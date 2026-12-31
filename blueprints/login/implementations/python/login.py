"""Login: many accounts, each with a name and a password. Standard library only; `auth_core.py` does the checking.

    login = Login('app.db', sign_up=True)
    token = login.create('ada', 'a long password')['session']
    login.check(token).id

`login_http.py` turns this into web routes. For encrypted content, pass a cipher such as `aes_gcm.py`.
"""
import secrets
import threading
import unicodedata

from auth_core import AuthError, Core, digest, hash_password

MAIL_CODE_SECONDS, MAIL_CODE_TRIES, MAIL_PAUSE = 600, 5, 60

SCHEMA = """
create table if not exists login_accounts (id text primary key, name text unique not null);
create table if not exists login_mail (name text, purpose text, digest text, expires real not null, tries integer not null,
  sent real not null, primary key (name, purpose));
"""


def clean_name(name):
    name = unicodedata.normalize('NFKC', name).strip().casefold()
    if not name or len(name) > 254 or not name.isprintable():
        raise AuthError('name_invalid')
    return name


class Login(Core):
    def __init__(self, path, sign_up=False, send=None, **options):
        """`sign_up`: whether visitors may create accounts after the first one.
        `send(address, purpose, code)`: delivers mail; `code` is None when the address already has an account.
        For the other options, see `Core`.
        """
        super().__init__(path, **options)
        self.sign_up, self.send = sign_up, send
        with self.db() as db:
            db.executescript(SCHEMA)

    # Accounts

    def account(self, name):
        """The id behind a name. An unknown name gets an id that opens nothing, so both are checked and slowed alike."""
        with self.db() as db:
            row = db.execute('select id from login_accounts where name = ?', (name,)).fetchone()
        return row['id'] if row else 'unknown ' + digest(name)

    def name(self, account_id):
        with self.db() as db:
            row = db.execute('select name from login_accounts where id = ?', (account_id,)).fetchone()
        return row and row['name']

    def can_create(self):
        return self.sign_up or not self.is_set_up()

    def still_open(self, db):
        if self.is_set_up(db) and not self.sign_up:
            raise AuthError('sign_up_closed')

    def create(self, name, password, mail_code=None):
        """Returns {'session'} or, with recovery on, {'recovery_code'}: the account opens after `confirm`."""
        name = clean_name(name)
        self.check_new(password)
        if not self.can_create():
            raise AuthError('sign_up_closed')
        if self.send and self.is_set_up():
            self.use_mail_code(name, 'sign_up', mail_code or '')
        row, code, data_key = self.prepare(secrets.token_hex(16), password)
        with self.change() as db:
            self.still_open(db)
            joined = 'from login_accounts a join auth_passwords p on p.id = a.id where'
            if db.execute(f'select 1 {joined} p.confirmed and a.name = ?', (name,)).fetchone():
                raise AuthError('name_taken')
            for old in db.execute(f'select a.id {joined} not p.confirmed and (a.name = ? or not ?)', (name, self.sign_up)).fetchall():
                db.execute('delete from login_accounts where id = ?', (old['id'],))
                db.execute('delete from auth_passwords where id = ?', (old['id'],))
            db.execute('insert into login_accounts values (?,?)', (row[0], name))
            self.insert(db, row)
        return self.created(row[0], code, data_key)

    def confirm(self, name, code):
        return self.confirm_code(self.account(clean_name(name)), code, before=self.still_open)

    def adopt(self, account_id, name, stored=None):
        """Bring in an account the project already has, with its id and old hash (see `old_hash`).
        Leave out `stored` to name a password that is already here: `adopt('owner', name)` moves an app from Unlock to Login."""
        with self.change() as db:
            if stored is not None:
                self.insert(db, (str(account_id), stored, 1, self.clock(), None, None, None))
            elif not db.execute('select 1 from auth_passwords where id = ? and confirmed', (str(account_id),)).fetchone():
                raise ValueError('no password with this id')
            db.execute('insert into login_accounts values (?,?)', (str(account_id), clean_name(name)))

    # Signing in and out

    def sign_in(self, name, password):
        try:
            return self.open_session(self.account(clean_name(name)), password)
        except AuthError as e:
            if e.code in ('name_invalid', 'wrong_password'):
                raise AuthError('wrong_credentials') from None
            raise

    sign_out = Core.end

    def recover(self, name, code, password):
        return self.recover_with_code(self.account(clean_name(name)), code, password)

    # Mail

    def send_code(self, name, purpose):
        """Mail a code for `reset` or `sign_up`. Nothing it returns or raises says whether the account exists."""
        name, now = clean_name(name), self.clock()
        if not self.send or purpose not in ('reset', 'sign_up'):
            raise AuthError('mail_unavailable')
        if purpose == 'sign_up' and not self.sign_up:
            raise AuthError('sign_up_closed')
        code = f'{secrets.randbelow(10 ** 8):08d}'
        with self.change() as db:
            known = db.execute('select 1 from login_accounts a join auth_passwords p on p.id = a.id where p.confirmed and a.name = ?', (name,)).fetchone()
            last = db.execute('select sent from login_mail where name = ? and purpose = ?', (name, purpose)).fetchone()
            if last and now - last['sent'] < MAIL_PAUSE:
                return
            db.execute('delete from login_mail where expires < ?', (now,))
            usable = bool(known) == (purpose == 'reset')
            db.execute('insert or replace into login_mail values (?,?,?,?,0,?)', (name, purpose, digest(name + code) if usable else '', now + MAIL_CODE_SECONDS, now))
        if known or purpose == 'sign_up':
            # In the background, so a slow mail server does not show which addresses exist.
            threading.Thread(target=self.send, args=(name, purpose, code if usable else None), daemon=True).start()

    def use_mail_code(self, name, purpose, code):
        now = self.clock()
        with self.db() as db:
            db.execute('update login_mail set tries = tries + 1 where name = ? and purpose = ?', (name, purpose))
            good = db.execute('delete from login_mail where name = ? and purpose = ? and digest = ? and expires > ? and tries <= ?',
                              (name, purpose, digest(name + code.strip()), now, MAIL_CODE_TRIES))
            if not good.rowcount:
                raise AuthError('code_invalid')

    def reset(self, name, mail_code, password, recovery_code=None):
        """Set a new password with a mailed code. Encrypted accounts also need the recovery code."""
        name = clean_name(name)
        self.check_new(password)
        account = self.account(name)
        if self.cipher and not recovery_code:
            raise AuthError('recovery_needed')
        if self.cipher and not self.code_matches(account, recovery_code):
            raise AuthError('code_invalid')  # before the mailed code is used up
        self.use_mail_code(name, 'reset', mail_code)
        if self.cipher:
            return self.recover_with_code(account, recovery_code, password)
        stored, _ = hash_password(password)
        with self.change() as db:
            db.execute('update auth_passwords set password = ? where id = ?', (stored, account))
            self.end_all(db, account)
        return {'session': self.start(account, None)}

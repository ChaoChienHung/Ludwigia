"""Passwords, sessions, waits, and recovery codes in SQLite. Standard library only.

The login and unlock Blueprints carry the same copy of this file, `auth_http.py`, `aes_gcm.py`, and `core_cases.py`.
A `subject` is whatever a password opens: an account in `login.py`, the whole app in `unlock.py`.
"""
import hashlib
import hmac
import secrets
import sqlite3
import threading
import time
from collections import namedtuple
from contextlib import contextmanager

COST = (2 ** 15, 8, 3)  # scrypt n, r, p: about 32 MB per check
FIRST_WAIT, LONGEST_WAIT, FORGET_TRIES = 30, 900, 86400
HASHING = threading.BoundedSemaphore(2)  # many sign-ins at once must not use up the memory

SCHEMA = """
create table if not exists auth_passwords (id text primary key, password text not null, confirmed integer not null,
  created real not null, key_by_password blob, key_by_code blob, code_hash text);
create table if not exists auth_sessions (id text primary key, subject text not null, created real not null, seen real not null);
create table if not exists auth_tries (subject text primary key, count integer not null, until real not null, last real not null);
"""

Opened = namedtuple('Opened', 'id key')


class AuthError(Exception):
    """`code` is what the page acts on; `seconds` is set for `wait`."""

    def __init__(self, code, seconds=None):
        super().__init__(code)
        self.code, self.seconds = code, seconds


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def stretch(password, salt, cost):
    n, r, p = cost
    with HASHING:
        out = hashlib.scrypt(password.encode(), salt=salt, n=n, r=r, p=p, maxmem=256 * n * r, dklen=64)
    return out[:32], out[32:]  # one half checks the password, the other unlocks the data key


def hash_password(password):
    salt = secrets.token_bytes(16)
    check, key = stretch(password, salt, COST)
    return '$'.join(['scrypt', *map(str, COST), salt.hex(), check.hex()]), key


def clean_code(code):
    return ''.join(c for c in code.upper() if c.isalnum())


def code_key(code):
    return hashlib.sha256(b'recovery key' + clean_code(code).encode()).digest()


def new_code():
    text = ''.join(secrets.choice('ABCDEFGHJKLMNPQRSTUVWXYZ23456789') for _ in range(28))  # 140 bits
    return '-'.join(text[i:i + 4] for i in range(0, 28, 4))


class Core:
    def __init__(self, path, idle_minutes=60 * 24 * 14, max_days=90, max_attempts=5, min_length=8, recovery=False,
                 cipher=None, old_hash=None, clock=time.time):
        """`cipher`: seal(key, data, context) and open(key, data, context); turns on encryption and recovery codes.
        `old_hash(password, stored)`: checks hashes made before this module; they are replaced when next used.
        """
        self.path, self.idle, self.longest = path, idle_minutes * 60, max_days * 86400
        self.max_attempts, self.min_length = max_attempts, min_length
        self.cipher, self.recovery = cipher, bool(recovery or cipher)
        self.old_hash, self.clock = old_hash, clock
        self.keys = {}  # session id -> data key; memory only
        self.dummy = hash_password(secrets.token_hex(16))[0]
        with self.db() as db:
            db.executescript(SCHEMA)

    @contextmanager
    def db(self):
        db = sqlite3.connect(self.path, timeout=10, isolation_level=None)
        db.row_factory = sqlite3.Row
        try:
            yield db
        finally:
            db.close()

    @contextmanager
    def change(self):
        """One write at a time; an error undoes all of it."""
        with self.db() as db:
            db.execute('begin immediate')
            try:
                yield db
            except BaseException:
                db.execute('rollback')
                raise
            db.execute('commit')

    # Setting a password for something new

    def is_set_up(self, db=None):
        if db is None:
            with self.db() as db:
                return self.is_set_up(db)
        return db.execute('select 1 from auth_passwords where confirmed limit 1').fetchone() is not None

    def prepare(self, subject, password):
        """The slow part, done before the write: a row for `auth_passwords`, the recovery code, and the data key."""
        self.check_new(password)
        stored, key = hash_password(password)
        data_key = secrets.token_bytes(32) if self.cipher else None
        code = new_code() if self.recovery else None
        return (subject, stored, not self.recovery, self.clock(), self.wrap(key, data_key, subject),
                self.wrap(code_key(code), data_key, subject) if code else None, digest(clean_code(code)) if code else None), code, data_key

    def insert(self, db, row):
        db.execute('insert into auth_passwords values (?,?,?,?,?,?,?)', row)

    def created(self, subject, code, data_key):
        """{'session'} or, with recovery on, {'recovery_code'}: it opens after `confirm_code`."""
        return {'recovery_code': code} if code else {'session': self.start(subject, data_key)}

    def confirm_code(self, subject, code, before=lambda db: None):
        """The user says the recovery code is saved: the password now works."""
        with self.change() as db:
            row = db.execute('select * from auth_passwords where id = ? and not confirmed', (subject,)).fetchone()
            if not row or not hmac.compare_digest(row['code_hash'], digest(clean_code(code))):
                raise AuthError('code_invalid')
            before(db)
            db.execute('update auth_passwords set confirmed = 1 where id = ?', (subject,))
        return {'session': self.start(subject, self.unwrap(code_key(code), row['key_by_code'], subject))}

    def record(self, subject):
        with self.db() as db:
            return db.execute('select * from auth_passwords where id = ? and confirmed', (subject,)).fetchone()

    # Opening and ending sessions

    def open_session(self, subject, password):
        row, key = self.check_password(subject, password)
        return {'session': self.start(subject, self.unwrap(key, row['key_by_password'], subject))}

    def check_password(self, subject, password):
        """An unknown subject takes the same time and gives the same error."""
        self.count_try(subject)
        row = self.record(subject)
        stored = row['password'] if row else self.dummy
        if stored.startswith('scrypt$'):
            _, n, r, p, salt, wanted = stored.split('$')
            check, key = stretch(password, bytes.fromhex(salt), (int(n), int(r), int(p)))
            good = hmac.compare_digest(check.hex(), wanted)
        else:
            good, key = bool(self.old_hash and self.old_hash(password, stored)), None
        if not row or not good:
            raise AuthError('wrong_password')
        with self.change() as db:
            db.execute('delete from auth_tries where subject = ?', (subject,))
            if key is None:
                stored, key = hash_password(password)
                db.execute('update auth_passwords set password = ? where id = ? and password = ?', (stored, row['id'], row['password']))
        return row, key

    def count_try(self, subject):
        """Counted before the check, so many guesses sent at once do not slip through."""
        now = self.clock()
        with self.change() as db:
            db.execute('delete from auth_tries where last < ? and until < ?', (now - FORGET_TRIES, now))
            row = db.execute('select * from auth_tries where subject = ?', (subject,)).fetchone()
            if row and row['until'] > now:
                raise AuthError('wait', int(row['until'] - now) + 1)
            count = row['count'] + 1 if row else 1
            over = count - self.max_attempts
            until = now + min(LONGEST_WAIT, FIRST_WAIT * 2 ** min(over, 10)) if over >= 0 else 0
            db.execute('insert or replace into auth_tries values (?,?,?,?)', (subject, count, until, now))

    def start(self, subject, data_key):
        token, now = secrets.token_urlsafe(32), self.clock()
        with self.change() as db:
            db.execute('insert into auth_sessions values (?,?,?,?)', (digest(token), subject, now, now))
        if data_key:
            self.keys[digest(token)] = data_key
        return token

    def check(self, token):
        """What this session opened, or AuthError('session_ended'). Call it on every private request."""
        self.sweep()
        session, now = digest(token or ''), self.clock()
        with self.db() as db:
            row = db.execute('select p.*, s.seen from auth_sessions s join auth_passwords p on p.id = s.subject where s.id = ?', (session,)).fetchone()
            key = self.keys.get(session)
            # After a restart the data key is gone from memory, so the password is needed again.
            if not row or (self.cipher and row['key_by_password'] and not key):
                raise AuthError('session_ended')
            if now - row['seen'] > 60:
                db.execute('update auth_sessions set seen = ? where id = ?', (now, session))
        return Opened(row['id'], key)

    def sweep(self):
        now = self.clock()
        with self.db() as db:
            ended = 'seen < ? or created < ?', (now - self.idle, now - self.longest)
            if db.execute(f'select 1 from auth_sessions where {ended[0]}', ended[1]).fetchone():
                db.execute(f'delete from auth_sessions where {ended[0]}', ended[1])
            if self.keys:
                live = {r[0] for r in db.execute('select id from auth_sessions')}
                for session in [s for s in list(self.keys) if s not in live]:
                    self.keys.pop(session, None)

    def end(self, token):
        with self.db() as db:
            db.execute('delete from auth_sessions where id = ?', (digest(token or ''),))
        self.keys.pop(digest(token or ''), None)

    # Changing and recovering passwords

    def check_new(self, password):
        if len(password) < self.min_length:
            raise AuthError('password_short')
        if len(password) > 1024:
            raise AuthError('password_long')

    def change_password(self, token, current, new):
        who = self.check(token)
        self.check_new(new)
        self.check_password(who.id, current)
        stored, key = hash_password(new)
        with self.change() as db:
            db.execute('update auth_passwords set password = ?, key_by_password = ? where id = ?', (stored, self.wrap(key, who.key, who.id), who.id))
            db.execute('delete from auth_sessions where subject = ? and id != ?', (who.id, digest(token)))
        self.sweep()

    def new_recovery_code(self, token, password):
        """Replace a lost code, or give an adopted password its first code and data key."""
        who = self.check(token)
        row, key = self.check_password(who.id, password)
        code, data_key = new_code(), who.key or (secrets.token_bytes(32) if self.cipher else None)
        with self.change() as db:
            db.execute('update auth_passwords set code_hash = ?, key_by_code = ?, key_by_password = ? where id = ?', (
                digest(clean_code(code)), self.wrap(code_key(code), data_key, row['id']), self.wrap(key, data_key, row['id']), row['id']))
        if data_key:
            self.keys[digest(token)] = data_key
        return {'recovery_code': code}

    def recover_with_code(self, subject, code, password):
        """The recovery code sets a new password once, and is replaced."""
        self.check_new(password)
        row, (stored, key) = self.record(subject), hash_password(password)
        if not row or not self.code_matches(subject, code):
            raise AuthError('code_invalid')
        data_key, fresh = self.unwrap(code_key(code), row['key_by_code'], row['id']), new_code()
        with self.change() as db:
            done = db.execute('update auth_passwords set password = ?, key_by_password = ?, key_by_code = ?, code_hash = ? where id = ? and code_hash = ?', (
                stored, self.wrap(key, data_key, row['id']), self.wrap(code_key(fresh), data_key, row['id']), digest(clean_code(fresh)), row['id'], row['code_hash']))
            if not done.rowcount:
                raise AuthError('code_invalid')
            self.end_all(db, subject)
        self.sweep()
        return {'session': self.start(row['id'], data_key), 'recovery_code': fresh}

    def code_matches(self, subject, code):
        row = self.record(subject)
        return hmac.compare_digest((row and row['code_hash']) or '', digest(clean_code(code)))

    def end_all(self, db, subject):
        db.execute('delete from auth_sessions where subject = ?', (subject,))
        db.execute('delete from auth_tries where subject = ?', (subject,))

    # Encrypted content

    def wrap(self, key, data_key, subject):
        return self.cipher.seal(key, data_key, b'data key ' + subject.encode()) if self.cipher and data_key else None

    def unwrap(self, key, wrapped, subject):
        return self.cipher.open(key, wrapped, b'data key ' + subject.encode()) if self.cipher and wrapped else None

    def seal(self, who, data):
        return self.cipher.seal(who.key, data, b'content ' + who.id.encode())

    def open(self, who, sealed):
        return self.cipher.open(who.key, sealed, b'content ' + who.id.encode())

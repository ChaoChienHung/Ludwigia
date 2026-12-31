"""Unlock: one password opens the app. No accounts and no names. Standard library only; `auth_core.py` does the checking.

    app = Unlock('app.db')
    token = app.set_up('a long password')['session']
    app.check(token)

`unlock_http.py` turns this into web routes. For encrypted content, pass a cipher such as `aes_gcm.py`.
"""
from auth_core import AuthError, Core

OWNER = 'owner'  # the only thing there is to open


class Unlock(Core):
    """For the options, see `Core`."""

    def set_up(self, password):
        """Returns {'session'} or, with recovery on, {'recovery_code'}: the app opens after `confirm`."""
        self.check_new(password)
        self.not_yet()
        row, code, data_key = self.prepare(OWNER, password)
        with self.change() as db:
            self.not_yet(db)
            db.execute('delete from auth_passwords where not confirmed')
            self.insert(db, row)
        return self.created(OWNER, code, data_key)

    def not_yet(self, db=None):
        if self.is_set_up(db):
            raise AuthError('already_set_up')

    def confirm(self, code):
        return self.confirm_code(OWNER, code)

    def adopt(self, stored):
        """Keep the password the project already has (see `old_hash`)."""
        with self.change() as db:
            self.not_yet(db)
            self.insert(db, (OWNER, stored, 1, self.clock(), None, None, None))

    def unlock(self, password):
        return self.open_session(OWNER, password)

    lock = Core.end

    def recover(self, code, password):
        return self.recover_with_code(OWNER, code, password)

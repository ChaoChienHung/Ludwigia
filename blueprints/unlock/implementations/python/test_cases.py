"""Cases from DESCRIPTION.md. Run: python3 -m unittest test_cases

C02 to C08 are in core_cases.py. C10 belongs to the page, in ../typescript, and needs a phone."""
import unittest

from core_cases import OTHER, PASSWORD, Base, CoreCases, StandIn
from unlock import Unlock
from unlock_http import UnlockWeb


class Cases(CoreCases, Base):
    kind, web, wrong = Unlock, UnlockWeb, 'wrong_password'
    setup_action = 'set-up', {'password': PASSWORD}

    def first(self, app):
        return app.set_up(PASSWORD)

    def confirm(self, app, code):
        return app.confirm(code)

    def enter(self, app, password):
        return app.unlock(password)['session']

    def recover(self, app, code, password):
        return app.recover(code, password)

    def test_c01_one_password(self):
        app = self.make()
        self.fails('wrong_password', app.unlock, PASSWORD)
        self.fails('session_ended', app.check, '')
        token = app.set_up(PASSWORD)['session']
        app.lock(token)
        self.fails('session_ended', app.check, token)
        self.fails('already_set_up', app.set_up, OTHER)
        app.unlock(PASSWORD)

    def test_c01_two_setups_at_once(self):
        app = self.make()
        results = self.at_once(6, lambda i: app.set_up(PASSWORD + str(i)))
        self.assertEqual(sum(isinstance(r, dict) for r in results), 1)

    def test_c01_an_unfinished_setup_can_start_over(self):
        app = self.make(recovery=True)
        old, new = app.set_up(PASSWORD)['recovery_code'], app.set_up(OTHER)['recovery_code']
        self.fails('code_invalid', app.confirm, old)
        app.confirm(new)
        app.unlock(OTHER)

    def test_c09_nothing_about_accounts(self):
        web = UnlockWeb(self.make(), hosts=['pc.example.ts.net'])
        self.post(web, 'set-up', {'password': PASSWORD})
        self.assertEqual(set(self.state(web)), {'open', 'setup', 'can_set_up', 'min_length', 'recovery', 'encrypted'})
        away = self.post(web, 'unlock', {'password': PASSWORD}, host='pc.example.ts.net', Origin='https://pc.example.ts.net')
        self.assertEqual(away[2], {'open': True})

    def test_an_existing_password_is_kept(self):
        app = self.make(cipher=StandIn, old_hash=lambda password, stored: stored == 'old:' + password)
        app.adopt('old:' + PASSWORD)
        self.fails('already_set_up', app.adopt, 'old:x')
        self.fails('wrong_password', app.unlock, 'wrong password')
        token = app.unlock(PASSWORD)['session']
        self.assertNotIn(b'old:', self.stored())
        code = app.new_recovery_code(token, PASSWORD)['recovery_code']
        sealed = app.seal(app.check(token), b'south')
        self.assertEqual(app.open(app.check(app.recover(code, OTHER)['session']), sealed), b'south')


if __name__ == '__main__':
    unittest.main()

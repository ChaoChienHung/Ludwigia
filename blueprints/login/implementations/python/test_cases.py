"""Cases from DESCRIPTION.md. Run: python3 -m unittest test_cases

C02 to C08 are in core_cases.py. The page's part of C10 is in ../typescript."""
import threading
import unittest

import auth_core
from core_cases import OTHER, PASSWORD, Base, CoreCases, StandIn
from login import Login
from login_http import LoginWeb


class Cases(CoreCases, Base):
    kind, web, wrong = Login, LoginWeb, 'wrong_credentials'
    setup_action = 'create', {'name': 'ada', 'password': PASSWORD}

    def first(self, app):
        return app.create('ada', PASSWORD)

    def confirm(self, app, code):
        return app.confirm('ada', code)

    def enter(self, app, password):
        return app.sign_in('ada', password)['session']

    def recover(self, app, code, password):
        return app.recover('ada', code, password)

    def test_c01_accounts(self):
        login = self.make()
        self.assertTrue(login.can_create())
        self.fails('wrong_credentials', login.sign_in, 'ada', PASSWORD)
        token = login.create('Ada', PASSWORD)['session']
        self.assertEqual(login.name(login.check(token).id), 'ada')
        login.sign_out(token)
        self.fails('session_ended', login.check, token)
        self.assertFalse(login.can_create())
        self.fails('sign_up_closed', login.create, 'bob', PASSWORD)

    def test_c01_two_setups_at_once(self):
        login = self.make()
        results = self.at_once(6, lambda i: login.create(f'user{i}', PASSWORD))
        self.assertEqual(sum(isinstance(r, dict) for r in results), 1)

    def test_c05_unknown_names_look_the_same(self):
        login = self.make(sign_up=True)
        login.create('ada', PASSWORD)
        waits = []
        for name in ('ada', 'nobody'):
            for _ in range(5):
                self.fails('wrong_credentials', login.sign_in, name, 'wrong password')
            waits.append(self.fails('wait', login.sign_in, name, 'wrong password').seconds)
        self.assertEqual(waits[0], waits[1])
        self.fails('code_invalid', login.recover, 'nobody', 'AAAA', OTHER)

    def test_c09_accounts_stay_apart(self):
        login = self.make(sign_up=True, cipher=StandIn)
        opened = {}
        for name in ('ada', 'bob'):
            code = login.create(name, PASSWORD)['recovery_code']
            opened[name] = login.check(login.confirm(name, code)['session'])
        self.assertNotEqual(opened['ada'].id, opened['bob'].id)
        sealed = login.seal(opened['ada'], b'the gate faces south')
        with self.assertRaises(ValueError):
            login.open(opened['bob'], sealed)
        self.fails('name_taken', login.create, 'ADA ', PASSWORD)

    def test_c10_a_new_device(self):
        web = LoginWeb(self.make(), hosts=['pc.example.ts.net'])
        self.post(web, 'create', {'name': 'ada', 'password': PASSWORD})
        state = self.state(web)
        self.assertEqual((state['can_create'], state['account']), (False, None))

    def mailer(self):
        sent, arrived = [], threading.Semaphore(0)

        def send(*message):
            sent.append(message)
            arrived.release()
        return sent, arrived, send

    def test_c11_reset_by_email(self):
        sent, arrived, send = self.mailer()
        login = self.make(send=send)
        old = login.create('ada@example.com', PASSWORD)['session']
        self.assertEqual(login.send_code('ada@example.com', 'reset'), login.send_code('nobody@example.com', 'reset'))
        self.assertTrue(arrived.acquire(timeout=5))
        self.assertFalse(arrived.acquire(timeout=0.1))
        self.assertEqual([m[0] for m in sent], ['ada@example.com'])
        for _ in range(5):
            self.fails('code_invalid', login.reset, 'ada@example.com', 'wrong', OTHER)
        self.fails('code_invalid', login.reset, 'ada@example.com', sent[0][2], OTHER)
        self.fails('code_invalid', login.reset, 'nobody@example.com', '', OTHER)
        self.now += 61
        login.send_code('ada@example.com', 'reset')
        self.assertTrue(arrived.acquire(timeout=5))
        login.reset('ada@example.com', sent[1][2], OTHER)
        self.fails('session_ended', login.check, old)
        self.fails('code_invalid', login.reset, 'ada@example.com', sent[1][2], 'another-password')

    def test_c11_sign_up_by_email(self):
        sent, arrived, send = self.mailer()
        login = self.make(sign_up=True, send=send)
        login.create('ada@example.com', PASSWORD)
        for name in ('ada@example.com', 'bob@example.com'):
            self.assertIsNone(login.send_code(name, 'sign_up'))
            self.assertTrue(arrived.acquire(timeout=5))
            self.fails('code_invalid', login.create, name, PASSWORD, 'wrong')
        self.assertIsNone(sent[0][2])
        login.create('bob@example.com', PASSWORD, sent[1][2])

    def test_c11_encrypted_reset_needs_both_codes(self):
        sent, arrived, send = self.mailer()
        login = self.make(cipher=StandIn, send=send)
        code = login.create('ada', PASSWORD)['recovery_code']
        login.confirm('ada', code)
        login.send_code('ada', 'reset')
        self.assertTrue(arrived.acquire(timeout=5))
        self.fails('recovery_needed', login.reset, 'ada', sent[0][2], OTHER)
        self.fails('code_invalid', login.reset, 'ada', sent[0][2], OTHER, 'AAAA')  # a typo keeps the mailed code
        self.assertIn('recovery_code', login.reset('ada', sent[0][2], OTHER, code))

    def test_existing_accounts_keep_their_password(self):
        login = self.make(cipher=StandIn, old_hash=lambda password, stored: stored == 'old:' + password)
        login.adopt(7, 'ada', 'old:' + PASSWORD)
        self.fails('wrong_credentials', login.sign_in, 'ada', 'wrong password')
        token = login.sign_in('ada', PASSWORD)['session']
        self.assertEqual(login.check(token).id, '7')
        self.assertNotIn(b'old:', self.stored())
        code = login.new_recovery_code(token, PASSWORD)['recovery_code']
        sealed = login.seal(login.check(token), b'south')
        self.assertEqual(login.open(login.check(login.recover('ada', code, OTHER)['session']), sealed), b'south')

    def test_moving_from_unlock(self):
        login = self.make()
        with login.change() as db:
            login.insert(db, ('owner', auth_core.hash_password(PASSWORD)[0], 1, self.now, None, None, None))  # what unlock.py leaves
        self.assertFalse(login.can_create())
        login.adopt('owner', 'ada')
        self.assertEqual(login.check(login.sign_in('ada', PASSWORD)['session']).id, 'owner')
        with self.assertRaises(ValueError):
            login.adopt('nothing', 'bob')


if __name__ == '__main__':
    unittest.main()

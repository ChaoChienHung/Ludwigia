"""Cases C02 to C08, which login and unlock share. `test_cases.py` runs them; the host class supplies the hooks."""
import hashlib
import hmac
import json
import tempfile
import threading
import unittest
from pathlib import Path

import auth_core
from auth_core import AuthError

auth_core.COST = (2 ** 10, 8, 1)  # fast enough for tests
PASSWORD, OTHER = 'pond-north-7421', 'gate-south-1980'


class StandIn:
    """Stands in for a real cipher so the cases need no extra package. Never use it for real content."""

    @staticmethod
    def seal(key, data, context):
        pad = hashlib.shake_256(key + context).digest(len(data))
        body = bytes(a ^ b for a, b in zip(data, pad))
        return hmac.digest(key, context + body, 'sha256') + body

    @staticmethod
    def open(key, sealed, context):
        body = sealed[32:]
        if not hmac.compare_digest(sealed[:32], hmac.digest(key, context + body, 'sha256')):
            raise ValueError('wrong key')
        return bytes(a ^ b for a, b in zip(body, hashlib.shake_256(key + context).digest(len(body))))


class Base(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.path, self.now = Path(folder.name, 'app.db'), 1_800_000_000.0

    def make(self, **options):
        return self.kind(self.path, clock=lambda: self.now, **options)

    def fails(self, code, run, *args, **kwargs):
        with self.assertRaises(AuthError) as caught:
            run(*args, **kwargs)
        self.assertEqual(caught.exception.code, code)
        return caught.exception

    def stored(self):
        return b''.join(p.read_bytes() for p in self.path.parent.iterdir())

    def at_once(self, count, run):
        """What each call returned, or its error code."""
        results = []

        def one(i):
            try:
                results.append(run(i))
            except AuthError as e:
                results.append(e.code)
        threads = [threading.Thread(target=one, args=(i,)) for i in range(count)]
        [t.start() for t in threads], [t.join() for t in threads]
        return results

    def post(self, web, action, data, host='localhost:8000', client='127.0.0.1', **headers):
        headers = {'Host': host, 'Origin': f'http://{host}', **{k.replace('_', '-'): v for k, v in headers.items()}}
        status, out, body = web.handle('POST', f'/any/{action}', headers, json.dumps(data).encode(), client)
        return status, dict(out), json.loads(body)

    def state(self, web, host='pc.example.ts.net', **headers):
        return json.loads(web.handle('GET', '/any/state', {'Host': host, **headers}, b'', '127.0.0.1')[2])


class CoreCases:
    """Hooks: `kind`, `web`, `setup_action`, `wrong`, and
    first(app) -> the first set-up's result, confirm(app, code), enter(app, password) -> token, recover(app, code, password)."""

    def opened(self, **options):
        app = self.make(**options)
        return app, self.first(app)['session']

    def encrypted(self, cipher=StandIn):
        app = self.make(cipher=cipher)
        code = self.first(app)['recovery_code']
        return app, code, self.confirm(app, code)['session']

    def test_c02_what_is_on_disk(self):
        app, token = self.opened()
        for secret in (PASSWORD, token):
            self.assertNotIn(secret.encode(), self.stored())
        self.assertNotEqual(auth_core.hash_password(PASSWORD)[0], auth_core.hash_password(PASSWORD)[0])
        self.fails('password_short', app.check_new, 'short')

    def test_c03_sessions_end(self):
        app, token = self.opened(idle_minutes=30, max_days=1)
        self.now += 29 * 60
        app.check(token)
        self.now += 31 * 60
        self.fails('session_ended', app.check, token)
        self.fails('session_ended', app.check, None)
        token = self.enter(app, PASSWORD)
        for _ in range(49):  # never idle for long, still under a day
            self.now += 29 * 60
            app.check(token)
        self.now += 29 * 60
        self.fails('session_ended', app.check, token)

    def test_c04_password_change(self):
        app, phone = self.opened()
        computer = self.enter(app, PASSWORD)
        self.fails('wrong_password', app.change_password, computer, 'not the password', OTHER)
        app.check(phone)
        app.change_password(computer, PASSWORD, OTHER)
        app.check(computer)
        self.fails('session_ended', app.check, phone)
        self.fails(self.wrong, self.enter, app, PASSWORD)
        self.enter(app, OTHER)

    def test_c05_guessing(self):
        app, open_session = self.opened(max_attempts=5)
        for _ in range(5):
            self.fails(self.wrong, self.enter, app, 'wrong password')
        first = self.fails('wait', self.enter, app, PASSWORD).seconds
        app.check(open_session)
        self.now += first
        self.fails(self.wrong, self.enter, app, 'wrong password')
        self.assertGreater(self.fails('wait', self.enter, app, PASSWORD).seconds, first)
        self.now += 3600
        self.enter(app, PASSWORD)

    def test_c05_many_guesses_at_once(self):
        app, _ = self.opened(max_attempts=5)
        seen = self.at_once(20, lambda _: self.enter(app, 'wrong password'))
        self.assertEqual((seen.count(self.wrong), seen.count('wait')), (5, 15))

    def test_c06_a_stolen_file(self):
        app, code, token = self.encrypted()
        sealed = app.seal(app.check(token), b'the gate faces south')
        self.path.with_name('content').write_bytes(sealed)
        for secret in (b'the gate faces south', app.check(token).key, code.encode(), code.replace('-', '').encode()):
            self.assertNotIn(secret, self.stored())
        app.change_password(token, PASSWORD, OTHER)
        self.assertEqual(app.open(app.check(token), sealed), b'the gate faces south')
        again = self.make(cipher=StandIn)  # a restart forgets the key
        self.fails('session_ended', again.check, token)
        self.assertEqual(again.open(again.check(self.enter(again, OTHER)), sealed), b'the gate faces south')

    def test_c06_real_cipher(self):
        try:
            import aes_gcm
        except ImportError:
            self.skipTest('needs the cryptography package')
        app, _, token = self.encrypted(aes_gcm)
        who = app.check(token)
        sealed = app.seal(who, b'the gate faces south')
        self.assertEqual(app.open(who, sealed), b'the gate faces south')
        with self.assertRaises(Exception):
            app.open(who, sealed[:-1] + bytes([sealed[-1] ^ 1]))

    def test_c07_forgotten_password(self):
        app = self.make(cipher=StandIn)
        code = self.first(app)['recovery_code']
        self.fails(self.wrong, self.enter, app, PASSWORD)
        self.assertFalse(app.is_set_up())
        self.fails('code_invalid', self.confirm, app, 'AAAA-BBBB')
        sealed = app.seal(app.check(self.confirm(app, code)['session']), b'south')
        out = self.recover(app, code.lower(), OTHER)
        self.assertEqual(app.open(app.check(out['session']), sealed), b'south')
        self.enter(app, OTHER)
        self.assertNotEqual(out['recovery_code'], code)
        self.fails('code_invalid', self.recover, app, code, 'another-password')

    def test_c08_another_website(self):
        web = self.web(self.make(), hosts=['pc.example.ts.net'])
        action, data = self.setup_action
        status, headers, body = self.post(web, action, data)
        self.assertEqual((status, body), (200, {'open': True}))
        for part in ('HttpOnly', 'SameSite=Strict'):
            self.assertIn(part, headers['Set-Cookie'])
        self.assertNotIn('Secure', headers['Set-Cookie'])
        mine = {'Host': 'localhost:8000', 'Cookie': headers['Set-Cookie'].split(';')[0]}
        web.guard('DELETE', {**mine, 'Origin': 'http://localhost:8000'})
        for bad in ({'Origin': 'https://evil.example'}, {'Origin': 'null'}, {'Origin': 'http://localhost:9999'}, {}, {'Sec-Fetch-Site': 'cross-site'}):
            self.fails('other_site', web.guard, 'DELETE', {**mine, **bad})
        self.fails('other_site', web.guard, 'GET', {**mine, 'Host': 'evil.example'})
        away = self.post(web, web.end, {}, host='pc.example.ts.net', Origin='https://pc.example.ts.net', Cookie=mine['Cookie'])
        self.assertIn('Secure', away[1]['Set-Cookie'])
        self.fails('session_ended', web.guard, 'GET', mine)

    def test_c01_set_up_only_on_the_servers_computer(self):
        web = self.web(self.make(), hosts=['pc.example.ts.net'])
        self.assertTrue(self.state(web, 'localhost')['can_set_up'])
        self.assertFalse(self.state(web)['can_set_up'])
        self.assertFalse(self.state(web, 'localhost', **{'X-Forwarded-For': '100.64.0.2'})['can_set_up'])
        action, data = self.setup_action
        self.assertEqual(self.post(web, action, data, host='pc.example.ts.net')[2]['error'], 'setup_elsewhere')
        self.post(web, action, data)
        after = self.state(web)
        self.assertEqual((after['setup'], after['can_set_up'], after['open']), (False, False, False))

    def test_requests_that_make_no_sense(self):
        web = self.web(self.make())
        action = self.setup_action[0]
        for body in (b'[', b'[]', b'{}', b'{"name": 1, "password": 2}', b' ' * 20000):
            status, _, out = web.handle('POST', f'/any/{action}', {'Host': 'localhost', 'Origin': 'http://localhost'}, body, '127.0.0.1')
            self.assertEqual((status, json.loads(out)['error']), (400, 'bad_request'))
        self.assertEqual(web.handle('GET', '/any/other', {'Host': 'localhost'})[0], 404)

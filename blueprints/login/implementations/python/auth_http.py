"""The web side of `auth_core.py`, for any framework: cookies, and refusing requests from other websites.

`login_http.py` and `unlock_http.py` add their own routes:

    status, headers, body = web.handle(method, path, headers, body, client_ip)   # paths under /login/ or /unlock/
    who = web.guard(method, headers)                                            # every other private route
"""
import json
from http.cookies import CookieError, SimpleCookie
from urllib.parse import urlsplit

from auth_core import AuthError

LOCAL = ('localhost', '127.0.0.1', '::1')
STATUS = {'wrong_credentials': 401, 'wrong_password': 401, 'session_ended': 401, 'wait': 429, 'sign_up_closed': 403,
          'already_set_up': 403, 'other_site': 403, 'setup_elsewhere': 403}


class Web:
    fields = {}  # action -> the text fields it needs
    end = ''  # the action that ends a session

    def __init__(self, core, hosts=(), origins=(), cookie='session'):
        """`hosts`: names the app is opened by, besides this computer. `origins`: other addresses of its own pages,
        such as a development server. `cookie`: use a different name for each app on the same computer."""
        self.core, self.hosts = core, {*LOCAL, *(h.lower() for h in hosts)}
        self.origins, self.cookie = set(origins), cookie

    def guard(self, method, headers):
        """What the session opened, or AuthError. Also refuses changes sent by other websites."""
        headers = {k.lower(): v for k, v in headers.items()}
        self.same_site(method, headers)
        return self.core.check(self.token(headers))

    def same_site(self, method, headers):
        if self.host(headers) not in self.hosts:
            raise AuthError('other_site')
        if method in ('GET', 'HEAD', 'OPTIONS'):
            return
        origin = headers.get('origin')
        if origin in self.origins or (origin and urlsplit(origin).netloc.lower() == headers['host'].lower()):
            return
        if origin or headers.get('sec-fetch-site') != 'same-origin':
            raise AuthError('other_site')

    def host(self, headers):
        try:
            return (urlsplit('//' + headers.get('host', '')).hostname or '').lower()
        except ValueError:
            return ''

    def token(self, headers):
        try:
            found = SimpleCookie(headers.get('cookie', '')).get(self.cookie)
        except CookieError:
            return ''
        return found.value if found else ''

    def on_this_computer(self, headers, client):
        # A proxy such as `tailscale serve` also connects from this computer, but says so.
        return client in LOCAL and self.host(headers) in LOCAL and not any(h.startswith('x-forwarded') or h == 'forwarded' for h in headers)

    def handle(self, method, path, headers, body=b'', client=''):
        headers = {k.lower(): v for k, v in headers.items()}
        out = [('Content-Type', 'application/json'), ('Cache-Control', 'no-store')]
        try:
            self.same_site(method, headers)
            action = path.split('?')[0].rsplit('/', 1)[-1]
            if method == 'GET' and action == 'state':
                result = self.state(headers, client)[0]
            elif method == 'POST' and action in self.fields:
                result = self.act(action, headers, self.read(action, body), client)
            else:
                return 404, out, b'{"error": "not_found"}'
        except AuthError as e:
            if e.seconds:
                out.append(('Retry-After', str(e.seconds)))
            error = {'error': e.code, **({'seconds': e.seconds} if e.seconds else {})}
            return STATUS.get(e.code, 400), out, json.dumps(error).encode()
        token = result.pop('session', None)
        if token is not None:
            secure = '' if self.host(headers) in LOCAL else '; Secure'
            age = self.core.longest if token else 0
            out.append(('Set-Cookie', f'{self.cookie}={token}; Path=/; HttpOnly; SameSite=Strict; Max-Age={age}{secure}'))
            result['open'] = bool(token)
        return 200, out, json.dumps(result).encode()

    def read(self, action, body):
        try:
            data = json.loads(body or b'{}') if len(body) <= 10000 else None
        except ValueError:
            data = None
        if not isinstance(data, dict) or not all(isinstance(v, str) for v in data.values()) or any(f not in data for f in self.fields[action].split()):
            raise AuthError('bad_request')
        return data

    def state(self, headers, client):
        core, first = self.core, not self.core.is_set_up()
        try:
            who = core.check(self.token(headers))
        except AuthError:
            who = None
        return {'open': bool(who), 'setup': first, 'can_set_up': first and self.on_this_computer(headers, client),
                'min_length': core.min_length, 'recovery': core.recovery, 'encrypted': bool(core.cipher)}, who

    def only_here(self, headers, client):
        """The first password is set on the server's own computer, so nobody else can get there first."""
        if not self.core.is_set_up() and not self.on_this_computer(headers, client):
            raise AuthError('setup_elsewhere')

    def act(self, action, headers, data, client):
        """Actions that login and unlock share."""
        token = self.token(headers)
        if action == self.end:
            self.core.end(token)
            return {'session': ''}
        if action == 'password':
            self.core.change_password(token, data['current'], data['new'])
            return {}
        return self.core.new_recovery_code(token, data['password'])

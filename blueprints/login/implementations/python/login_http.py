"""Web routes for `login.py`, under /login/. See `auth_http.py`.

    web = LoginWeb(login, hosts=['my-computer.example.ts.net'])
"""
from auth_http import Web


class LoginWeb(Web):
    end = 'sign-out'
    fields = {'sign-in': 'name password', 'create': 'name password', 'confirm': 'name code', 'recover': 'name code password',
              'send-code': 'name purpose', 'reset': 'name mail_code password', 'password': 'current new', 'recovery-code': 'password', 'sign-out': ''}

    def state(self, headers, client):
        state, who = super().state(headers, client)
        return {**state, 'account': self.core.name(who.id) if who else None, 'mail': bool(self.core.send),
                'can_create': self.core.can_create() and (not state['setup'] or state['can_set_up'])}, who

    def act(self, action, headers, data, client):
        login = self.core
        if action in ('create', 'confirm'):
            self.only_here(headers, client)
        if action == 'sign-in':
            return login.sign_in(data['name'], data['password'])
        if action == 'create':
            return login.create(data['name'], data['password'], data.get('mail_code'))
        if action == 'confirm':
            return login.confirm(data['name'], data['code'])
        if action == 'recover':
            return login.recover(data['name'], data['code'], data['password'])
        if action == 'reset':
            return login.reset(data['name'], data['mail_code'], data['password'], data.get('recovery_code'))
        if action == 'send-code':
            login.send_code(data['name'], data['purpose'])
            return {}
        return super().act(action, headers, data, client)

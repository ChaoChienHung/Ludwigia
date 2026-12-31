"""Web routes for `unlock.py`, under /unlock/. See `auth_http.py`.

    web = UnlockWeb(app, hosts=['my-computer.example.ts.net'])
"""
from auth_http import Web


class UnlockWeb(Web):
    end = 'lock'
    fields = {'unlock': 'password', 'set-up': 'password', 'confirm': 'code', 'recover': 'code password',
              'password': 'current new', 'recovery-code': 'password', 'lock': ''}

    def act(self, action, headers, data, client):
        app = self.core
        if action in ('set-up', 'confirm'):
            self.only_here(headers, client)
        if action == 'unlock':
            return app.unlock(data['password'])
        if action == 'set-up':
            return app.set_up(data['password'])
        if action == 'confirm':
            return app.confirm(data['code'])
        if action == 'recover':
            return app.recover(data['code'], data['password'])
        return super().act(action, headers, data, client)

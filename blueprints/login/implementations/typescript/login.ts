/**
 * Login page for many accounts, without a framework.
 *   const page = mountLogin(root, { appName: 'Ledger', onSignedIn: (name) => start(name) });
 * Call `page.signOut()` for a sign-out button, and when a request answers `session_ended`.
 * Works with ../python/login_http.py. In React, call mountLogin in an effect and `destroy` on cleanup.
 */
import { createPage, h, PAGE_TEXT, type Field, type PageState, type Reply } from './page.ts';
import { nameMemory, screenFor, type Screen } from './screen.ts';

export const LOGIN_TEXT = {
  ...PAGE_TEXT,
  signIn: 'Sign in', create: 'Create account', welcome: (name: string) => `Welcome back, ${name}`, name: 'Account name',
  other: 'Use another account', forget: 'Forget this account on this device', hasAccount: 'I already have an account',
  mailCode: 'Code from the email', sendCode: 'Send a code',
  codeSent: 'If this address can be used here, a code is on its way. It works for 10 minutes.',
  errors: {
    ...PAGE_TEXT.errors,
    wrong_credentials: 'The name or password is wrong.', name_taken: 'This name is taken.', name_invalid: 'This name cannot be used.',
    sign_up_closed: 'New accounts are not accepted here.',
  },
};
export type LoginOptions = {
  onSignedIn: (name: string) => void;
  appName?: string; base?: string; memoryKey?: string; text?: typeof LOGIN_TEXT;
};
type State = PageState & { account: string | null; can_create: boolean; mail: boolean };

export function mountLogin(root: HTMLElement, options: LoginOptions) {
  const { base = '/login', appName = '', text: t = LOGIN_TEXT } = options;
  let store: Storage | undefined;
  try { store = localStorage; } catch { /* storage is blocked */ }
  const memory = nameMemory(options.memoryKey ?? 'login-name', store);
  const page = createPage<State>(root, {
    base, appName, text: t, end: 'sign-out',
    show: (state) => show(screenFor(state, memory.get())),
    opened: (state) => options.onSignedIn(state.account!),
  });
  const { call, field, link, form } = page;

  const signedIn = (name: string) => () => { memory.set(name); options.onSignedIn(name.trim().toLowerCase()); };

  function show(view: Screen) {
    const name = memory.get();
    if (view === 'create') create();
    else if (view === 'password' && name) {
      const password = field(t.password, 'password', 'current-password');
      form(t.welcome(name), [page.hiddenName(name), password.row], t.signIn,
        [link(t.forgot, () => recover(name)), link(t.other, () => show('sign-in')), link(t.forget, () => { memory.forget(); show('sign-in'); })],
        async () => {
          const reply = await call('sign-in', { name, password: password.input.value });
          return page.finish(reply.error === 'wrong_credentials' ? { error: 'wrong_password' } : reply, signedIn(name));
        });
    } else {
      const who = field(t.name, 'text', 'username'), password = field(t.password, 'password', 'current-password');
      form(t.signIn, [who.row, password.row], t.signIn,
        [link(t.forgot, () => recover('')), ...(page.state().can_create ? [link(t.create, () => show('create'))] : [])],
        async () => page.finish(await call('sign-in', { name: who.input.value, password: password.input.value }), signedIn(who.input.value)));
    }
  }

  /** A code field with a button that mails the code. */
  function mailField(who: Field, purpose: 'reset' | 'sign_up') {
    const code = field(t.mailCode, 'text', 'one-time-code'), note = h('p', { className: 'auth-hint' });
    code.input.inputMode = 'numeric';
    note.setAttribute('role', 'status');
    code.row.lastElementChild!.append(link(t.sendCode, async () => {
      if (!who.input.value) return who.input.focus();
      const reply = await call('send-code', { name: who.input.value, purpose });
      note.textContent = reply.error ? page.errorText(reply.error) : t.codeSent;
    }));
    return { code, rows: [code.row, note] };
  }

  function create() {
    const { setup, mail: canMail } = page.state();
    const who = field(t.name, 'text', 'username'), password = page.newPassword();
    const mail = canMail && !setup ? mailField(who, 'sign_up') : undefined;
    form(setup ? t.setUp : t.create, [who.row, ...(mail?.rows ?? []), ...password.rows], t.next,
      setup ? [] : [link(t.hasAccount, () => show('sign-in'))],
      async () => {
        const problem = password.problem();
        if (problem) return problem;
        const name = who.input.value;
        const reply = await call('create', { name, password: password.value(), ...(mail ? { mail_code: mail.code.input.value } : {}) });
        return page.created(reply, (code) => call('confirm', { name, code }), signedIn(name));
      });
  }

  function recover(name: string) {
    const state = page.state();
    const back = link(t.back, () => show(screenFor(state, memory.get())));
    if (!state.recovery && !state.mail) return page.message(t.recoverTitle, t.noRecovery, back);
    const who = field(t.name, 'text', 'username', name), password = page.newPassword();
    const mail = state.mail ? mailField(who, 'reset') : undefined;
    // With mail and no encryption the mailed code is enough; otherwise the recovery code is needed.
    const code = !mail || state.encrypted ? field(t.recoveryCode, 'text', 'off') : undefined;
    form(t.recoverTitle, [who.row, ...(mail?.rows ?? []), ...(code ? [code.row] : []), ...password.rows], t.next, [back], async () => {
      const problem = password.problem();
      if (problem) return problem;
      const data = { name: who.input.value, password: password.value() };
      const reply: Reply = mail
        ? await call('reset', { ...data, mail_code: mail.code.input.value, ...(code ? { recovery_code: code.input.value } : {}) })
        : await call('recover', { ...data, code: code!.input.value });
      return page.finish(reply, signedIn(data.name));
    });
  }

  return { ready: page.open(), signOut: page.lock, destroy: page.destroy };
}

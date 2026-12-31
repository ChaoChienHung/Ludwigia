/**
 * The parts that the login and unlock pages share: forms, codes, waiting, and locking. No framework.
 * The login and unlock Blueprints carry the same copy of this file and `page.css`.
 */

/** Default wording. A project passes its own object of the same shape for another language. */
export const PAGE_TEXT = {
  password: 'Password', newPassword: 'New password', again: 'New password again', show: 'Show', hide: 'Hide',
  forgot: 'Forgot your password?', back: 'Back', next: 'Continue', setUp: 'Set a password',
  minLength: (n: number) => `At least ${n} characters.`,
  setUpElsewhere: 'No password yet. Open this app on the computer it runs on to set the first one.',
  codeTitle: 'Save your recovery code',
  codeHint: 'It sets a new password if you forget yours. Keep it somewhere other than this device.',
  codeWarning: 'Without the password and this code, the content cannot be opened by anyone.',
  codeSaved: 'I saved the code', copy: 'Copy', copied: 'Copied',
  recoverTitle: 'Set a new password', recoveryCode: 'Recovery code', noRecovery: 'This app has no way to reset a password from here.',
  errors: {
    wrong_password: 'The password is wrong.', wait: (seconds: number) => `Too many tries. Try again in ${seconds} s.`,
    password_short: 'The password is too short.', different: 'The two passwords are different.', code_invalid: 'The code is wrong or has expired.',
    offline: 'The app cannot reach its server.', other: 'Something went wrong. Try again.',
  },
};
export type PageText = typeof PAGE_TEXT;
export type PageState = { open: boolean; setup: boolean; can_set_up: boolean; min_length: number; recovery: boolean; encrypted: boolean };
export type Reply = { error?: string; seconds?: number; open?: boolean; recovery_code?: string };
export type Field = { input: HTMLInputElement; row: HTMLElement };
export type PageOptions<S extends PageState> = {
  base: string;
  /** The action that ends a session. */
  end: string;
  appName: string;
  text: PageText;
  /** Show the right form for a locked app. */
  show: (state: S) => void;
  /** The server says the session is still good. */
  opened: (state: S) => void;
};

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Node | string)[]) {
  const el = document.createElement(tag);
  Object.assign(el, props);
  el.append(...children);
  return el;
}

export function createPage<S extends PageState>(root: HTMLElement, options: PageOptions<S>) {
  const { base, end, appName, text: t } = options;
  const box = h('div', { className: 'auth' });
  let state: S | undefined;
  let timer = 0;
  let alive = true;
  let locking = false;
  let fieldId = 0;
  root.replaceChildren(box);

  const errorText = (code: string) => {
    const known = (t.errors as Record<string, unknown>)[code];
    return typeof known === 'string' ? known : t.errors.other;
  };

  async function call(action: string, data?: Record<string, string>): Promise<Reply> {
    try {
      const reply = await fetch(`${base}/${action}`, data
        ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : { cache: 'no-store' });
      return await reply.json() as Reply;
    } catch { return { error: 'offline' }; }
  }

  function field(label: string, type: 'text' | 'password', autocomplete: string, value = ''): Field {
    const id = `auth-field-${++fieldId}`;
    const input = h('input', { id, type, value, required: true });
    input.setAttribute('autocomplete', autocomplete);
    if (type === 'text') { input.autocapitalize = 'none'; input.spellcheck = false; }
    const line = h('div', { className: 'auth-input' }, input);
    if (type === 'password') {
      const eye = h('button', { type: 'button', className: 'auth-link', textContent: t.show });
      eye.onclick = () => {
        input.type = input.type === 'password' ? 'text' : 'password';
        eye.textContent = input.type === 'password' ? t.show : t.hide;
      };
      line.append(eye);
    }
    return { input, row: h('div', { className: 'auth-field' }, h('label', { htmlFor: id, textContent: label }), line) };
  }
  const link = (label: string, onclick: () => void) => h('button', { type: 'button', className: 'auth-link', textContent: label, onclick });

  /** For password managers: they need a name to offer the right password, but the user already knows it. */
  function hiddenName(value: string) {
    const input = h('input', { type: 'text', value, readOnly: true, tabIndex: -1, className: 'auth-hidden' });
    input.setAttribute('autocomplete', 'username');
    input.setAttribute('aria-hidden', 'true');
    return input;
  }

  /** A page with only text and links. */
  function message(title: string, body: string, ...links: Node[]) {
    clearInterval(timer);
    box.replaceChildren(h('form', {}, h('h1', { textContent: title }), h('p', { textContent: body }), ...links));
  }

  /** One form: fields, a button, an error line. `send` returns an error to show, or nothing. */
  function form(title: string, parts: (Node | string)[], button: string, links: Node[], send: () => Promise<Reply | void>, enabled = () => true) {
    clearInterval(timer);
    const error = h('p', { className: 'auth-error' });
    error.setAttribute('role', 'alert');
    const submit = h('button', { type: 'submit', className: 'auth-submit', textContent: button });
    const heading = h('h1', { textContent: title });
    const el = h('form', { noValidate: true }, ...(appName ? [h('p', { className: 'auth-app', textContent: appName })] : []),
      heading, ...parts, error, submit, h('div', { className: 'auth-links' }, ...links));
    let busy = false;
    const ready = () => { submit.disabled = busy || !enabled(); };
    el.addEventListener('change', ready);
    el.onsubmit = async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      const empty = [...el.querySelectorAll<HTMLInputElement>('input[required]')].find((i) => !i.value);
      if (empty) { empty.focus(); return; }
      busy = true; ready(); error.textContent = '';
      const reply = await send();
      if (!alive || !el.isConnected) return;
      busy = false; ready();
      if (reply?.error === 'wait') return wait(reply.seconds ?? 30);
      if (reply?.error) error.textContent = errorText(reply.error);
    };
    function wait(seconds: number) {
      const until = Date.now() + seconds * 1000;
      const tick = () => {
        const left = Math.ceil((until - Date.now()) / 1000);
        busy = left > 0; ready();
        error.textContent = busy ? t.errors.wait(left) : '';
        if (!busy) clearInterval(timer);
      };
      timer = window.setInterval(tick, 1000);
      tick();
    }
    ready();
    box.replaceChildren(el);
    ([...el.querySelectorAll<HTMLInputElement>('input')].find((i) => !i.value || i.type === 'checkbox') ?? submit).focus();
    return el;
  }

  function newPassword() {
    const first = field(t.newPassword, 'password', 'new-password'), again = field(t.again, 'password', 'new-password');
    first.input.minLength = state?.min_length ?? 8;
    const rows = [first.row, h('p', { className: 'auth-hint', textContent: t.minLength(state?.min_length ?? 8) }), again.row];
    const problem = (): Reply | undefined => first.input.value.length < (state?.min_length ?? 8) ? { error: 'password_short' }
      : first.input.value !== again.input.value ? { error: 'different' } : undefined;
    return { rows, problem, value: () => first.input.value };
  }

  function showCode(code: string, next: () => Promise<Reply | void>) {
    const saved = h('input', { type: 'checkbox' });
    const copy = link(t.copy, async () => {
      try { await navigator.clipboard.writeText(code); copy.textContent = t.copied; } catch { getSelection()?.selectAllChildren(shown); }
    });
    const shown = h('output', { className: 'auth-code', textContent: code });
    form(t.codeTitle, [h('p', { textContent: t.codeHint }), shown, copy,
      ...(state?.encrypted ? [h('p', { className: 'auth-warning', textContent: t.codeWarning })] : []),
      h('label', { className: 'auth-check' }, saved, t.codeSaved)], t.next, [], next, () => saved.checked);
  }

  /** After setting a password: show the recovery code if there is one, then go on. */
  function finish(reply: Reply, next: () => void): Reply | void {
    if (reply.error) return reply;
    const go = () => { box.replaceChildren(); next(); };
    if (reply.recovery_code) return showCode(reply.recovery_code, async () => go());
    go();
  }

  /** The first screen for a new password; `confirm` runs once the recovery code is saved. */
  function created(reply: Reply, confirm: (code: string) => Promise<Reply>, next: () => void): Reply | void {
    if (reply.error || reply.open) return finish(reply, next);
    const code = reply.recovery_code!;
    showCode(code, async () => finish(await confirm(code), next));
  }

  async function open() {
    // A lock that could not reach the server is finished here, before anything opens again.
    if (locking) locking = !!(await call(end, {})).error;
    const reply = locking ? { error: 'offline' } : await call('state');
    if (!alive) return;
    if (reply.error) {
      form(appName || t.password, [h('p', { textContent: t.errors.offline })], t.next, [], async () => { await open(); });
      return;
    }
    state = reply as unknown as S;
    if (state.open) { box.replaceChildren(); return options.opened(state); }
    if (state.setup && !state.can_set_up) return message(appName || t.setUp, t.setUpElsewhere, link(t.next, () => void open()));
    options.show(state);
  }

  return {
    call, field, link, form, message, hiddenName, newPassword, finish, created, errorText, open,
    state: () => state!,
    /** End the session and ask for the password. */
    async lock() { box.replaceChildren(); locking = true; await open(); },
    destroy() { alive = false; clearInterval(timer); box.remove(); },
  };
}

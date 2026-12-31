/**
 * One password opens the app. No accounts and no framework.
 *   const page = mountUnlock(root, { appName: 'Diary', onUnlocked: start });
 *   lockWhenAway({ minutes: 5, lock: () => { clearTheScreen(); return page.lock(); } });   // from away.ts
 * Also call `page.lock()` when a request answers `session_ended`.
 * Works with ../python/unlock_http.py. In React, call mountUnlock in an effect and `destroy` on cleanup.
 */
import { createPage, PAGE_TEXT, type PageState } from './page.ts';

export const UNLOCK_TEXT = { ...PAGE_TEXT, title: 'Locked', unlock: 'Unlock' };
export type UnlockOptions = { onUnlocked: () => void; appName?: string; base?: string; text?: typeof UNLOCK_TEXT };

export function mountUnlock(root: HTMLElement, options: UnlockOptions) {
  const { base = '/unlock', appName = '', text: t = UNLOCK_TEXT, onUnlocked } = options;
  const page = createPage<PageState>(root, {
    base, appName, text: t, end: 'lock', show: (state) => (state.setup ? setUp() : locked()), opened: onUnlocked,
  });
  const { call, field, link, form } = page;
  const known = () => page.hiddenName(appName || 'app');

  function locked() {
    const password = field(t.password, 'password', 'current-password');
    form(t.title, [known(), password.row], t.unlock, [link(t.forgot, recover)],
      async () => page.finish(await call('unlock', { password: password.input.value }), onUnlocked));
  }

  function setUp() {
    const password = page.newPassword();
    form(t.setUp, [known(), ...password.rows], t.next, [], async () => password.problem()
      ?? page.created(await call('set-up', { password: password.value() }), (code) => call('confirm', { code }), onUnlocked));
  }

  function recover() {
    const back = link(t.back, locked);
    if (!page.state().recovery) return page.message(t.recoverTitle, t.noRecovery, back);
    const code = field(t.recoveryCode, 'text', 'off'), password = page.newPassword();
    form(t.recoverTitle, [known(), code.row, ...password.rows], t.next, [back], async () => password.problem()
      ?? page.finish(await call('recover', { code: code.input.value, password: password.value() }), onUnlocked));
  }

  return { ready: page.open(), lock: page.lock, destroy: page.destroy };
}

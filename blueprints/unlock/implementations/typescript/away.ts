/** Ask for the password again? Also when the clock went back. */
export const shouldLock = (leftAt: number, now: number, minutes: number) => now - leftAt >= minutes * 60_000 || now < leftAt;

/** Cover the app as soon as it goes to the background; after `minutes`, call `lock` and keep the cover until it is done. */
export function lockWhenAway({ minutes, lock }: { minutes: number; lock: () => unknown }) {
  const cover = document.createElement('div');
  cover.className = 'auth-cover';
  let leftAt = 0;
  const onChange = async () => {
    if (document.visibilityState === 'hidden') { leftAt = Date.now(); document.body.append(cover); return; }
    const away = leftAt;
    leftAt = 0;
    if (away && shouldLock(away, Date.now(), minutes)) await lock();
    if (!leftAt) cover.remove();
  };
  document.addEventListener('visibilitychange', onChange);
  return () => { document.removeEventListener('visibilitychange', onChange); cover.remove(); };
}

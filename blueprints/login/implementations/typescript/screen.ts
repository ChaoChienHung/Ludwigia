/** What the login page shows, and what this device remembers. No DOM, so it can be tested and reused. */
export type Screen = 'password' | 'sign-in' | 'create';
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** A device without a name is not proof that no account exists: only the server knows that. */
export function screenFor(state: { setup: boolean }, remembered: string | null): Screen {
  if (state.setup) return 'create';
  return remembered ? 'password' : 'sign-in';
}

/** Keeps the name of the last successful sign-in, and nothing else. Works without storage, such as in private windows. */
export function nameMemory(key: string, store: Store | undefined) {
  const safely = <T>(run: () => T): T | null => { try { return run(); } catch { return null; } };
  return {
    get: () => safely(() => store?.getItem(key) ?? null),
    set: (name: string) => void safely(() => store?.setItem(key, name)),
    forget: () => void safely(() => store?.removeItem(key)),
  };
}

/**
 * The page's part of the cases in ../../DESCRIPTION.md that needs no browser.
 * Run: node --experimental-strip-types --test cases.test.ts   (Node 22.6+)
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { nameMemory, screenFor } from './screen.ts';

const storage = () => {
  const items = new Map<string, string>();
  return { items, getItem: (k: string) => items.get(k) ?? null, setItem: (k: string, v: string) => void items.set(k, v), removeItem: (k: string) => void items.delete(k) };
};

test('C10 setup first, then the password alone', () => {
  assert.equal(screenFor({ setup: true }, null), 'create');
  assert.equal(screenFor({ setup: false }, 'ada'), 'password');
});
test('C10 a new device asks for the name and never offers setup', () => {
  assert.equal(screenFor({ setup: false }, null), 'sign-in');
  assert.equal(screenFor({ setup: true }, 'ada'), 'create');
});
test('C10 the device keeps one name', () => {
  const store = storage(), memory = nameMemory('app-name', store);
  memory.set('ada'); memory.set('bob');
  assert.deepEqual([...store.items], [['app-name', 'bob']]);
  memory.forget();
  assert.equal(memory.get(), null);
});
test('C10 blocked storage only means asking for the name', () => {
  const blocked = () => { throw new Error('blocked'); };
  const memory = nameMemory('app-name', { getItem: blocked, setItem: blocked, removeItem: blocked });
  memory.set('ada');
  assert.equal(memory.get(), null);
});

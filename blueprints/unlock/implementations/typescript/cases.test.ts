/**
 * The page's part of the cases in ../../DESCRIPTION.md that needs no browser.
 * Run: node --experimental-strip-types --test cases.test.ts   (Node 22.6+)
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { shouldLock } from './away.ts';

test('C10 lock after the limit, or when the clock went back', () => {
  const minute = 60_000;
  assert.equal(shouldLock(0, 59_000, 1), false);
  assert.equal(shouldLock(0, 2 * minute, 1), true);
  assert.equal(shouldLock(2 * minute, 0, 1), true);
});

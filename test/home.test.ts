// @ts-nocheck -- run with `node --test`; the project has no Node types
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { githubUser, ranked, splitWork } from '../src/lib/home.ts';

test('ranks named items first and keeps the rest in order', () => {
  assert.deepEqual(ranked(['a', 'b', 'c', 'd'], ['c', 'a'], (x) => x), ['c', 'a', 'b', 'd']);
  assert.deepEqual(ranked(['a', 'b'], undefined, (x) => x), ['a', 'b']);
});

test('reads the user from a profile URL', () => {
  assert.equal(githubUser('https://github.com/Shreesh-Sree'), 'Shreesh-Sree');
  assert.equal(githubUser(undefined), undefined);
});

test('splits side hustles from professional work by type', () => {
  const { professional, side } = splitWork([{ type: 'internship' }, { type: 'Open Source' }, {}]);
  assert.deepEqual([professional.length, side.length], [2, 1]);
});

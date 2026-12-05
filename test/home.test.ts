// @ts-nocheck -- run with `node --test`; the project has no Node types
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { githubUser, headline, schooling, sentences, ranked, splitWork } from '../src/lib/home.ts';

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

test('splits achievements and education into title and detail', () => {
  assert.deepEqual(headline('Fellow, APJ: 1 of 38'), { title: 'Fellow, APJ', detail: '1 of 38' });
  assert.deepEqual(headline('Redis Developer, October'), { title: 'Redis Developer', detail: 'October' });
  assert.deepEqual(sentences("St. Joseph's, Anna University. B.Tech in AI."), ["St. Joseph's, Anna University", 'B.Tech in AI']);
});

test('keeps awards from the school beside it', () => {
  const s = schooling("St. Joseph's College of Engineering, Anna University. B.Tech in AI, CGPA 8.23, expected May 2028.", ["Star Performer, St. Joseph's", 'Redis Developer, October']);
  assert.deepEqual([s.school, s.degree, s.facts, s.there.length, s.elsewhere], ["St. Joseph's College of Engineering, Anna University", 'B.Tech in AI', ['CGPA 8.23', 'expected May 2028'], 1, ['Redis Developer, October']]);
});

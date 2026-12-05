// @ts-nocheck -- run with `node --test`; the project has no Node types
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { breadcrumbs, jsonForScript, metaDescription, withUtm } from '../src/lib/seo.ts';

test('keeps short text and trims long text on a word within the limit', () => {
  assert.equal(metaDescription('  short   text '), 'short text');
  const out = metaDescription('word, '.repeat(60));
  assert.ok(out.length <= 160 && out.endsWith('word…'));
});

test('adds campaign tags and keeps existing query values', () => {
  assert.equal(withUtm('https://a.dev/blog/x?ref=1', 'rss', 'feed', 'x'), 'https://a.dev/blog/x?ref=1&utm_source=rss&utm_medium=feed&utm_campaign=x');
});

test('builds breadcrumbs below the home page only, and escapes script endings', () => {
  assert.equal(breadcrumbs('https://a.dev', '/', 'home'), null);
  assert.deepEqual(breadcrumbs('https://a.dev', '/blog/x', 'Post').itemListElement.map((e) => e.name), ['home', 'blog', 'Post']);
  assert.ok(!jsonForScript({ a: '</script>' }).includes('<'));
});

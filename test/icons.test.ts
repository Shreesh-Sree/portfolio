// @ts-nocheck -- run with `node --test`; the project has no Node types
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { iconSlug } from '../src/lib/icons.ts';

test('derives Simple Icons slugs and honours overrides', () => {
  assert.deepEqual(['C++', 'Node.js', 'GitHub Actions'].map((n) => iconSlug(n)), ['cplusplus', 'nodedotjs', 'githubactions']);
  assert.equal(iconSlug('NATS JetStream', { 'NATS JetStream': 'natsdotio' }), 'natsdotio');
});

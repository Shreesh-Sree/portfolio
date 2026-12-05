// @ts-nocheck -- run with `node --test`; the project has no Node types
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getGitHubData } from '../src/lib/github.ts';

const repo = (full_name, extra = {}) => ({ name: full_name.split('/')[1], full_name, description: 'd', html_url: full_name, language: 'Go', stargazers_count: 0, fork: false, archived: false, pushed_at: '2026-01-01', ...extra });

test('counts organisation repositories as your own', async () => {
  const asked = [];
  globalThis.fetch = async (url) => {
    asked.push(decodeURIComponent(url));
    const body = url.includes('/users/me/orgs') ? [{ login: 'Org' }]
      : url.includes('/users/me/repos') ? [repo('me/solo'), repo('me/blank', { description: null })]
      : url.includes('/orgs/Org/repos') ? [repo('Org/big', { description: null, pushed_at: '2026-02-01' }), repo('Org/forked', { fork: true })]
      : url.includes('Org/big/contributors') ? [{ login: 'Me', contributions: 40 }]
      : url.includes('Org/forked/contributors') ? [{ login: 'me', contributions: 4 }, { login: 'x', contributions: 900 }]
      : url.includes('/search/') ? { total_count: 7, items: [] }
      : { public_repos: 2, followers: 1 };
    return new Response(JSON.stringify(body));
  };
  const data = await getGitHubData('me');
  assert.deepEqual(data.repos.map((r) => r.name), ['Org/big', 'solo']);
  assert.deepEqual(data.orgWork.map((r) => [r.name, r.commits]), [['Org/big', 40], ['Org/forked', 4]]);
  assert.equal(data.orgPulls, 7);
  assert.ok(asked.some((u) => u.includes('-user:me -user:Org')));
});

test('keeps the last complete snapshot when GitHub rate limits', async () => {
  const store = new Map();
  const kv = { get: async (k) => store.has(k) ? JSON.parse(store.get(k)) : null, put: async (k, v) => store.set(k, v) };
  store.set('portfolio:github:v9:you', JSON.stringify({ at: 0, data: { total: 'old' } }));
  globalThis.fetch = async () => new Response('', { status: 403 });
  assert.equal((await getGitHubData('you', kv)).total, 'old');
});

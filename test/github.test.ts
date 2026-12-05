// @ts-nocheck -- run with `node --test`; the project has no Node types
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseContributions } from '../src/lib/github.ts';

test('parses total and returns days in date order', () => {
  const html = `<h2>3,300\n contributions\n in the last year</h2>
    <td data-ix="1" data-date="2025-12-07" id="b" data-level="4"></td>
    <td data-ix="0" data-date="2025-11-30" id="a" data-level="0"></td>
    <tool-tip id="t" for="b" class="x">12 contributions on December 7th.</tool-tip>`;
  assert.deepEqual(parseContributions(html), { total: '3,300', days: [{ date: '2025-11-30', level: 0, label: '2025-11-30' }, { date: '2025-12-07', level: 4, label: '12 contributions on December 7th.' }] });
});

test('unknown markup gives an empty calendar', () => {
  assert.deepEqual(parseContributions('<html></html>'), { total: '', days: [] });
});

// @ts-nocheck -- run with `node --test`; the project has no Node types
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { contributionStats, featured, languageShares } from '../src/lib/stats.ts';

const day = (date, label) => ({ date, level: 0, label });

test('counts active days, the longest run, the best day and monthly totals', () => {
  const s = contributionStats([day('2026-01-30', '2 contributions on January 30th.'), day('2026-01-31', '1,204 contributions on January 31st.'), day('2026-02-01', 'No contributions on February 1st.'), day('2026-02-02', '1 contribution on February 2nd.')]);
  assert.deepEqual([s.active, s.longest, s.best.count, s.months.map((m) => m.count)], [3, 2, 1204, [1206, 1]]);
});

test('ranks languages by share of repositories and ignores blanks', () => {
  assert.deepEqual(languageShares([{ language: 'Go' }, { language: 'Go' }, { language: 'Rust' }, { language: '' }]), [{ name: 'Go', percent: 67 }, { name: 'Rust', percent: 33 }]);
});

test('shows a mirrored repository once and puts starred ones first', () => {
  const r = (name, stars, description = '') => ({ name, stars, description });
  assert.deepEqual(featured([r('new', 0, 'd'), r('Org/Engine', 25, 'd'), r('Other/engine', 0), r('Aether', 0), r('Org/aether', 0, 'd')]).map((x) => x.name), ['Org/Engine', 'new', 'Org/aether']);
});

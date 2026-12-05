import type { Day } from './github';

export const dayCount = (day: Day) => Number(day.label.match(/^(\d[\d,]*) contribution/)?.[1].replace(/,/g, '') ?? 0);

export function contributionStats(days: Day[]) {
  let active = 0, longest = 0, run = 0, best = { count: 0, date: '' };
  const months = new Map<string, number>();
  for (const day of days) {
    const count = dayCount(day);
    run = count ? run + 1 : 0;
    longest = Math.max(longest, run);
    if (count) active++;
    if (count > best.count) best = { count, date: day.date };
    months.set(day.date.slice(0, 7), (months.get(day.date.slice(0, 7)) ?? 0) + count);
  }
  return { active, longest, best, months: [...months].slice(-12).map(([month, count]) => ({ month, count })) };
}

export function languageShares(repos: { language: string }[], limit = 5) {
  const counts = new Map<string, number>();
  for (const { language } of repos) if (language) counts.set(language, (counts.get(language) ?? 0) + 1);
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([name, count]) => ({ name, percent: Math.round((count / total) * 100) }));
}

export function featured<T extends { name: string; stars: number; description: string }>(repos: T[], limit = 8): T[] {
  const best = new Map<string, T>();
  const score = (r: T) => r.stars * 2 + (r.description ? 1 : 0);
  for (const repo of repos) {
    const key = repo.name.split('/').pop()!.toLowerCase();
    if (!best.has(key) || score(repo) > score(best.get(key)!)) best.set(key, repo);
  }
  // sort is stable, so equally starred repositories stay most recently pushed first
  return [...best.values()].sort((a, b) => b.stars - a.stars).slice(0, limit);
}

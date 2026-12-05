import type { KVLike } from './strapi';

export interface Day { date: string; level: number; label: string }
export interface PullRequest { repo: string; number: number; title: string; url: string }
export interface Repo { name: string; description: string; url: string; language: string; stars: number }
export interface GitHubData { total: string; days: Day[]; pulls: PullRequest[]; repos: Repo[] }

export function parseContributions(html: string): { total: string; days: Day[] } {
  const tips = new Map([...html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)].map((m) => [m[1], m[2].trim()]));
  const days = [...html.matchAll(/<td[^>]*data-date="([\d-]+)"[^>]*>/g)]
    .map(([cell, date]) => ({
      date,
      level: Number(cell.match(/data-level="(\d)"/)?.[1] ?? 0),
      label: tips.get(cell.match(/\sid="([^"]+)"/)?.[1] ?? '') || date,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1] ?? '';
  return { total, days };
}

async function get(url: string): Promise<Response> {
  const res = await fetch(url, { headers: { 'User-Agent': 'portfolio' }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`GitHub request failed for ${url}: HTTP ${res.status}`);
  return res;
}

// Hidden owners are excluded in the query, so their PRs do not crowd everyone else out of the page of results.
async function fetchPulls(user: string, hidden: string[]): Promise<PullRequest[]> {
  const owners = [user, ...hidden.filter((h) => !h.includes('/'))];
  const q = encodeURIComponent(`author:${user} is:pr is:merged ${owners.map((o) => `-user:${o}`).join(' ')}`);
  const json = (await (await get(`https://api.github.com/search/issues?q=${q}&sort=created&per_page=30`)).json()) as {
    items: { number: number; title: string; html_url: string; repository_url: string }[];
  };
  return json.items.map((i) => ({
    repo: i.repository_url.split('/repos/')[1],
    number: i.number,
    title: i.title,
    url: i.html_url,
  }));
}

async function fetchRepos(user: string): Promise<Repo[]> {
  const json = (await (await get(`https://api.github.com/users/${user}/repos?type=owner&sort=pushed&per_page=100`)).json()) as {
    name: string; description: string | null; html_url: string; language: string | null; stargazers_count: number; fork: boolean; archived: boolean;
  }[];
  return json
    .filter((r) => !r.fork && !r.archived && r.description && r.name !== user)
    .map((r) => ({ name: r.name, description: r.description!, url: r.html_url, language: r.language ?? '', stars: r.stargazers_count }));
}

let memory: { until: number; key: string; data: GitHubData } | undefined;

// The page still renders if GitHub is down or rate limited: each part falls back to empty.
export async function getGitHubData(user: string | undefined, kv?: KVLike, hidden: string[] = []): Promise<GitHubData> {
  if (!user) return { total: '', days: [], pulls: [], repos: [] };
  const key = `portfolio:github:v5:${user}:${hidden.join()}`;
  const cached = (await kv?.get<GitHubData>(key, 'json').catch(() => null)) ?? (memory?.key === key && Date.now() < memory.until ? memory.data : null);
  if (cached) return cached;
  const [calendar, pulls, repos] = await Promise.all([
    get(`https://github.com/users/${user}/contributions`).then((r) => r.text()).then(parseContributions).catch(() => ({ total: '', days: [] })),
    fetchPulls(user, hidden).catch(() => []),
    fetchRepos(user).catch(() => []),
  ]);
  const data = { ...calendar, pulls, repos };
  // A partial result is kept briefly, so a rate limit is not hammered on every request.
  const complete = calendar.days.length > 0 && pulls.length > 0 && repos.length > 0;
  memory = { until: Date.now() + (complete ? 3600_000 : 300_000), key, data };
  if (complete) await kv?.put(key, JSON.stringify(data), { expirationTtl: 3600 }).catch(() => {});
  return data;
}

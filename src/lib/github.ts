import type { KVLike } from './strapi';

// Everything here comes from GitHub itself and refreshes on this interval.
const FRESH_SECONDS = 900;

export interface Day { date: string; level: number; label: string }
export interface PullRequest { repo: string; number: number; title: string; url: string }
export interface Repo { name: string; description: string; url: string; language: string; stars: number }
export interface Profile { repos: number; followers: number }
export interface OrgRepo { name: string; url: string; commits: number }
export interface GitHubData { total: string; days: Day[]; pulls: PullRequest[]; repos: Repo[]; orgWork: OrgRepo[]; orgPulls: number; user?: Profile }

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

let token: string | undefined;

async function get(url: string): Promise<Response> {
  // A token raises the API limit from 60 to 5,000 requests an hour; it is only ever sent to the API host.
  const auth: Record<string, string> = token && url.startsWith('https://api.github.com/') ? { Authorization: `Bearer ${token}` } : {};
  const res = await fetch(url, { headers: { 'User-Agent': 'portfolio', ...auth }, signal: AbortSignal.timeout(6000) });
  if (!res.ok) throw new Error(`GitHub request failed for ${url}: HTTP ${res.status}`);
  return res;
}

// Your own account and organisations are excluded in the query, so their PRs do not crowd everyone else out of the page of results.
async function fetchPulls(user: string, orgs: string[]): Promise<PullRequest[]> {
  const owners = [user, ...orgs];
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

interface ApiRepo {
  name: string; full_name: string; description: string | null; html_url: string; language: string | null; stargazers_count: number; fork: boolean; archived: boolean; pushed_at: string;
}

const api = async <T>(path: string) => {
  const res = await get(`https://api.github.com/${path}`);
  return (res.status === 204 ? [] : await res.json()) as T; // an empty repository has no contributor list
};

// Your own repositories and your public organisations' repositories, most recently pushed first.
async function fetchRepos(user: string, orgs: string[]) {
  const lists = await Promise.all([`users/${user}/repos?type=owner`, ...orgs.map((o) => `orgs/${o}/repos?type=public`)].map((path) => api<ApiRepo[]>(`${path}&sort=pushed&per_page=100`)));
  const all = lists.flat().filter((r) => !r.archived).sort((a, b) => b.pushed_at.localeCompare(a.pushed_at));
  const mine = (r: ApiRepo) => r.full_name.startsWith(`${user}/`);
  const repos: Repo[] = all
    .filter((r) => !r.fork && r.name !== user && (r.description || !mine(r)))
    .map((r) => ({ name: mine(r) ? r.name : r.full_name, description: r.description ?? '', url: r.html_url, language: r.language ?? '', stars: r.stargazers_count }));
  // Forks count here too: only your own commits are tallied.
  let partial = false;
  const orgWork = await Promise.all(all.filter((r) => !mine(r)).map(async (r) => {
    const people = await api<{ login: string; contributions: number }[]>(`repos/${r.full_name}/contributors?per_page=100`).catch(() => { partial = true; return []; });
    return { name: r.full_name, url: r.html_url, commits: people.find((p) => p.login.toLowerCase() === user.toLowerCase())?.contributions ?? 0 };
  }));
  return { repos, partial, orgWork: orgWork.filter((r) => r.commits > 0).sort((a, b) => b.commits - a.commits) };
}

const fetchOrgPulls = async (user: string, orgs: string[]) =>
  orgs.length ? (await api<{ total_count: number }>(`search/issues?q=${encodeURIComponent(`author:${user} is:pr is:merged ${orgs.map((o) => `user:${o}`).join(' ')}`)}&per_page=1`)).total_count : 0;

const fetchOrgs = async (user: string) => (await api<{ login: string }[]>(`users/${user}/orgs`)).map((o) => o.login);

async function fetchUser(user: string): Promise<Profile> {
  const json = await api<{ public_repos: number; followers: number }>(`users/${user}`);
  return { repos: json.public_repos, followers: json.followers };
}

interface Snapshot { at: number; data: GitHubData }
let memory: (Snapshot & { key: string }) | undefined;

// The page still renders if GitHub is down or rate limited: each part falls back to empty.
export async function getGitHubData(user: string | undefined, kv?: KVLike, apiToken?: string): Promise<GitHubData> {
  token = apiToken;
  if (!user) return { total: '', days: [], pulls: [], repos: [], orgWork: [], orgPulls: 0 };
  const key = `portfolio:github:v9:${user}`;
  const last = (await kv?.get<Snapshot>(key, 'json').catch(() => null)) ?? (memory?.key === key ? memory : undefined);
  if (last && Date.now() - last.at < FRESH_SECONDS * 1000) return last.data;
  const orgs = await fetchOrgs(user).catch(() => undefined);
  const [calendar, pulls, { partial, ...work }, orgPulls, profile] = await Promise.all([
    get(`https://github.com/users/${user}/contributions`).then((r) => r.text()).then(parseContributions).catch(() => ({ total: '', days: [] })),
    // Without the organisation list their pull requests would pass as upstream ones, so show none.
    orgs ? fetchPulls(user, orgs).catch(() => []) : [],
    fetchRepos(user, orgs ?? []).catch(() => ({ repos: [], orgWork: [], partial: true })),
    fetchOrgPulls(user, orgs ?? []).catch(() => 0),
    fetchUser(user).catch(() => undefined),
  ]);
  const data = { ...calendar, ...work, pulls, orgPulls, user: profile };
  const complete = !partial && orgs !== undefined && profile !== undefined && calendar.days.length > 0 && pulls.length > 0 && work.repos.length > 0;
  // After a failure or rate limit the last complete snapshot keeps being served, and GitHub is retried in five minutes.
  const retryAt = Date.now() - (FRESH_SECONDS - 300) * 1000;
  const snapshot = complete ? { at: Date.now(), data } : { at: retryAt, data: last?.data ?? data };
  memory = { key, ...snapshot };
  if (complete || last) await kv?.put(key, JSON.stringify(snapshot), { expirationTtl: 60 * 60 * 24 * 30 }).catch(() => {});
  return snapshot.data;
}

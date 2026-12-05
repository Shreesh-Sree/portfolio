import { sectionHref } from './home';
export interface Profile {
  name: string;
  handle?: string;
  role: string;
  location: string;
  availability?: string;
  bio: string;
  email?: string;
  github?: string;
  linkedin?: string;
  x?: string;
  home?: HomeConfig;
}

// JSON field `home` on the Profile single type.
export interface HomeConfig {
  featuredProjects?: string[];
  hiddenRepos?: string[];
  commitsHeading?: string;
  pullsHeading?: string;
  aboutHeading?: string;
  education?: string;
  recognition?: string[];
  icons?: Record<string, string>;
  featuredWork?: string[];
  sideTypes?: string[];
  notes?: Record<string, string>;
  hiddenNav?: string[];
  verification?: { google?: string; bing?: string };
  workHeading?: string;
  sideHeading?: string;
  reposHeading?: string;
  timezone?: string;
  contactHeading?: string;
  contactText?: string;
  contactButton?: string;
}

export interface Project {
  updatedAt?: string;
  id: string;
  title: string;
  slug: string;
  tagline?: string;
  description: string;
  metrics?: string;
  tech?: string[];
  highlights?: string[];
  architecture?: string;
  content?: string;
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  type?: string;
  summary: string;
  highlights?: string[];
}

export interface Thought {
  updatedAt?: string;
  id: string;
  title: string;
  slug: string;
  date: string;
  readTime?: string;
  excerpt: string;
  content: string;
  tags?: string[];
}

export interface NavItem {
  key: string;
  label: string;
  href: string;
}

export interface SocialLink {
  title: string;
  href: string;
}

export interface NowItem {
  title: string;
  detail: string;
}

export interface NowConfig {
  updatedLabel: string;
  location?: string;
  focus: string;
  items?: NowItem[];
}

export interface UseItem {
  id: string;
  category: string;
  name: string;
  detail?: string;
  href?: string;
}

export interface StackCategory {
  id: string;
  category: string;
  items: string[];
}

export interface SiteConfig {
  navItems: NavItem[];
  blogHeading: string;
  blogViewAllText: string;
  blogBackText: string;
  workHeading: string;
  workViewAllText: string;
  projectsHeading: string;
  projectsViewAllText: string;
  nowHeading?: string;
  nowViewAllText?: string;
  stackHeading?: string;
  stackViewAllText?: string;
  usesHeading?: string;
  usesViewAllText?: string;
  elsewhereHeading: string;
  socialLinks: SocialLink[];
  footerPrefix?: string;
  footerLinkLabel?: string;
  footerLinkHref?: string;
}

export interface PortfolioData {
  site: SiteConfig;
  profile: Profile;
  now: NowConfig;
  projects: Project[];
  experiences: Experience[];
  thoughts: Thought[];
  uses: UseItem[];
  stacks: StackCategory[];
}

export interface KVLike {
  get<T = unknown>(key: string, type: 'json'): Promise<T | null>;
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface RuntimeEnv {
  STRAPI_API_URL?: string;
  STRAPI_API_TOKEN?: string;
  STRAPI_ADMIN_TOKEN?: string;
  GITHUB_TOKEN?: string;
  MCP_OAUTH_PASSWORD?: string;
  REVALIDATE_SECRET?: string;
  PORTFOLIO_CACHE?: KVLike;
}

export const PORTFOLIO_CACHE_KEY = 'portfolio:data:v1';

const processEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};

function resolveStrapiConfig(runtimeEnv?: RuntimeEnv) {
  const url = (
    runtimeEnv?.STRAPI_API_URL ||
    import.meta.env.STRAPI_API_URL ||
    processEnv.STRAPI_API_URL ||
    'https://cms.stjosephsplacements.in'
  ).replace(/\/$/, '');

  const token =
    runtimeEnv?.STRAPI_API_TOKEN ||
    import.meta.env.STRAPI_API_TOKEN ||
    processEnv.STRAPI_API_TOKEN ||
    '';

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  return { url, headers };
}

async function fetchStrapiCollection<T>(pluralApiId: string, cfg: { url: string; headers: Record<string, string> }): Promise<T[]> {
  const res = await fetch(`${cfg.url}/api/${pluralApiId}?pagination[pageSize]=50&sort=createdAt:desc`, {
    headers: cfg.headers,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Strapi request failed for /api/${pluralApiId}: HTTP ${res.status}`);
  }
  const json = (await res.json()) as { data?: T[] };
  return Array.isArray(json.data) ? json.data : [];
}

async function fetchStrapiSingle<T>(singularApiId: string, cfg: { url: string; headers: Record<string, string> }): Promise<T> {
  const res = await fetch(`${cfg.url}/api/${singularApiId}`, {
    headers: cfg.headers,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Strapi request failed for /api/${singularApiId}: HTTP ${res.status}`);
  }
  const json = (await res.json()) as { data?: T | null };
  if (!json.data) {
    throw new Error(`Strapi /api/${singularApiId} returned empty data. Please fill and save it in Strapi Admin.`);
  }
  return json.data;
}

export async function fetchFreshPortfolioData(runtimeEnv?: RuntimeEnv): Promise<PortfolioData> {
  const cfg = resolveStrapiConfig(runtimeEnv);
  const [site, profile, now, projects, experiences, thoughts, uses, stacks] = await Promise.all([
    fetchStrapiSingle<SiteConfig>('site', cfg),
    fetchStrapiSingle<Profile>('profile', cfg),
    fetchStrapiSingle<NowConfig>('now', cfg),
    fetchStrapiCollection<Project>('projects', cfg),
    fetchStrapiCollection<Experience>('works', cfg),
    fetchStrapiCollection<Thought>('posts', cfg),
    fetchStrapiCollection<UseItem>('uses', cfg),
    fetchStrapiCollection<StackCategory>('stacks', cfg),
  ]);

  return { site, profile, now, projects, experiences, thoughts, uses, stacks };
}

export async function getPortfolioData(runtimeEnv?: RuntimeEnv): Promise<PortfolioData> {
  // Local dev always reads the CMS, so edits show on refresh.
  const kv = import.meta.env.DEV ? undefined : runtimeEnv?.PORTFOLIO_CACHE;
  if (kv) {
    try {
      const cached = await kv.get<PortfolioData>(PORTFOLIO_CACHE_KEY, 'json');
      if (cached) return cached;
    } catch {
      // Fall through to origin fetch if KV read fails
    }
  }

  const fresh = await fetchFreshPortfolioData(runtimeEnv);

  if (kv) {
    try {
      await kv.put(PORTFOLIO_CACHE_KEY, JSON.stringify(fresh), { expirationTtl: 60 });
    } catch {
      // Non-fatal if KV write fails
    }
  }

  return fresh;
}

export function buildCommandEntries(data: PortfolioData) {
  const entries: { id: string; group: string; label: string; hint?: string; href: string; external?: boolean }[] = [];

  for (const item of (data.site.navItems ?? []).filter((n) => n.href !== '/uses').map((n) => ({ ...n, href: sectionHref(n.href) }))) {
    entries.push({ id: `nav-${item.href}`, group: 'page', label: item.label, hint: `[${item.key}]`, href: item.href });
  }
  for (const post of data.thoughts) {
    entries.push({ id: `post-${post.slug}`, group: 'blog', label: post.title, hint: post.date, href: `/blog/${post.slug}` });
  }
  for (const proj of data.projects) {
    entries.push({
      id: `proj-${proj.slug}`,
      group: 'project',
      label: proj.title,
      hint: proj.metrics || proj.tagline,
      href: `/projects/${proj.slug}`,
      external: false,
    });
  }
  for (const link of data.site.socialLinks ?? []) {
    entries.push({
      id: `link-${link.title}`,
      group: 'link',
      label: link.title,
      href: link.href,
      external: link.href.startsWith('http'),
    });
  }
  return entries;
}

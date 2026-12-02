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
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  tagline?: string;
  description: string;
  metrics?: string;
  tech?: string[];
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

export interface SiteConfig {
  navItems: NavItem[];
  blogHeading: string;
  blogViewAllText: string;
  blogBackText: string;
  workHeading: string;
  workViewAllText: string;
  projectsHeading: string;
  projectsViewAllText: string;
  elsewhereHeading: string;
  socialLinks: SocialLink[];
  footerPrefix?: string;
  footerLinkLabel?: string;
  footerLinkHref?: string;
}

export interface PortfolioData {
  site: SiteConfig;
  profile: Profile;
  projects: Project[];
  experiences: Experience[];
  thoughts: Thought[];
}

const runtimeEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
const STRAPI_URL = (import.meta.env.STRAPI_API_URL || runtimeEnv.STRAPI_API_URL || 'https://cms.stjosephsplacements.in').replace(/\/$/, '');
const STRAPI_TOKEN = import.meta.env.STRAPI_API_TOKEN || runtimeEnv.STRAPI_API_TOKEN || '';

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (STRAPI_TOKEN) headers['Authorization'] = `Bearer ${STRAPI_TOKEN}`;
  return headers;
}

async function fetchStrapiCollection<T>(pluralApiId: string): Promise<T[]> {
  const res = await fetch(`${STRAPI_URL}/api/${pluralApiId}?pagination[pageSize]=50&sort=createdAt:desc`, {
    headers: buildHeaders(),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`Strapi request failed for /api/${pluralApiId}: HTTP ${res.status}`);
  }
  const json = (await res.json()) as { data?: T[] };
  return Array.isArray(json.data) ? json.data : [];
}

async function fetchStrapiSingle<T>(singularApiId: string): Promise<T> {
  const res = await fetch(`${STRAPI_URL}/api/${singularApiId}`, {
    headers: buildHeaders(),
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

export async function getPortfolioData(): Promise<PortfolioData> {
  const [site, profile, projects, experiences, thoughts] = await Promise.all([
    fetchStrapiSingle<SiteConfig>('site'),
    fetchStrapiSingle<Profile>('profile'),
    fetchStrapiCollection<Project>('projects'),
    fetchStrapiCollection<Experience>('works'),
    fetchStrapiCollection<Thought>('posts'),
  ]);

  return {
    site,
    profile,
    projects,
    experiences,
    thoughts,
  };
}

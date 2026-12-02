import { fallbackPortfolio, type PortfolioData } from '../data/portfolio';

const STRAPI_URL = (import.meta.env.STRAPI_API_URL || 'https://cms.stjosephsplacements.in').replace(/\/$/, '');
const STRAPI_TOKEN = import.meta.env.STRAPI_API_TOKEN || '';

async function fetchStrapiCollection<T>(pluralApiId: string): Promise<T[] | null> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (STRAPI_TOKEN) headers['Authorization'] = `Bearer ${STRAPI_TOKEN}`;

    const res = await fetch(`${STRAPI_URL}/api/${pluralApiId}?pagination[pageSize]=50&sort=createdAt:desc`, {
      headers,
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: T[] };
    return Array.isArray(json.data) && json.data.length > 0 ? json.data : null;
  } catch {
    return null;
  }
}

async function fetchStrapiSingle<T>(singularApiId: string): Promise<Partial<T> | null> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (STRAPI_TOKEN) headers['Authorization'] = `Bearer ${STRAPI_TOKEN}`;

    const res = await fetch(`${STRAPI_URL}/api/${singularApiId}`, {
      headers,
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { data?: Partial<T> | null };
    return json.data ?? null;
  } catch {
    return null;
  }
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const [profile, projects, experiences, thoughts] = await Promise.all([
    fetchStrapiSingle<PortfolioData['profile']>('profile'),
    fetchStrapiCollection<PortfolioData['projects'][number]>('projects'),
    fetchStrapiCollection<PortfolioData['experiences'][number]>('works'),
    fetchStrapiCollection<PortfolioData['thoughts'][number]>('posts'),
  ]);

  return {
    ...fallbackPortfolio,
    profile: profile ? { ...fallbackPortfolio.profile, ...profile } : fallbackPortfolio.profile,
    projects: projects ?? fallbackPortfolio.projects,
    experiences: experiences ?? fallbackPortfolio.experiences,
    thoughts: thoughts ?? fallbackPortfolio.thoughts,
  };
}

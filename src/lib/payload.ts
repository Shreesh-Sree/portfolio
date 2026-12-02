import { fallbackPortfolio, type PortfolioData, type Project, type Experience, type Thought } from '../data/portfolio';

const PAYLOAD_URL = (import.meta.env.PAYLOAD_API_URL || 'https://cms.stjosephsplacements.in').replace(/\/$/, '');
const PAYLOAD_KEY = import.meta.env.PAYLOAD_API_KEY || '';

async function fetchPayloadCollection<T>(slug: string): Promise<T[] | null> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (PAYLOAD_KEY) headers['Authorization'] = `users API-Key ${PAYLOAD_KEY}`;

    const res = await fetch(`${PAYLOAD_URL}/api/${slug}?limit=50&sort=-createdAt`, {
      headers,
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { docs?: T[] };
    return Array.isArray(json.docs) && json.docs.length > 0 ? json.docs : null;
  } catch {
    return null;
  }
}

export async function getPortfolioData(): Promise<PortfolioData> {
  const [projects, experiences, thoughts] = await Promise.all([
    fetchPayloadCollection<Project>('projects'),
    fetchPayloadCollection<Experience>('experiences'),
    fetchPayloadCollection<Thought>('thoughts'),
  ]);

  return {
    ...fallbackPortfolio,
    projects: projects ?? fallbackPortfolio.projects,
    experiences: experiences ?? fallbackPortfolio.experiences,
    thoughts: thoughts ?? fallbackPortfolio.thoughts,
  };
}

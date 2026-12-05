import { runtimeEnv } from '../lib/env';
import type { APIRoute } from 'astro';
import { getPortfolioData } from '../lib/strapi';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() || 'https://shreesh.algoqx.tech').replace(/\/$/, '');
  const data = await getPortfolioData(runtimeEnv);

  const lines: string[] = [
    `# ${data.profile.name}${data.profile.handle ? ` (${data.profile.handle})` : ''}`,
    '',
    `> ${data.profile.role} · ${data.profile.location}`,
    '',
    data.profile.bio,
    '',
    '## Sections',
    `- [Home](${origin}/)`,
    `- [Projects](${origin}/projects)`,
    `- [Blog](${origin}/blog)`,
    `- [RSS Feed](${origin}/rss.xml)`,
    '',
    '## Projects',
    ...data.projects.map((p) => `- [${p.title}](${origin}/projects/${p.slug}): ${p.tagline || p.description}`),
    '',
    '## Blog Posts',
    ...data.thoughts.map((t) => `- [${t.title}](${origin}/blog/${t.slug}): ${t.excerpt}`),
    '',
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';
import { getPortfolioData, type RuntimeEnv } from '../lib/strapi';

export const GET: APIRoute = async ({ site, locals }) => {
  const origin = (site?.toString() || 'https://shreesh.algoqx.tech').replace(/\/$/, '');
  const runtimeEnv = (locals as { runtime?: { env?: RuntimeEnv } }).runtime?.env;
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
    `- [Work](${origin}/work)`,
    `- [Projects](${origin}/projects)`,
    `- [Blog](${origin}/blog)`,
    `- [Now](${origin}/now)`,
    `- [Stack](${origin}/stack)`,
    `- [Uses](${origin}/uses)`,
    `- [RSS Feed](${origin}/rss.xml)`,
    '',
    '## Projects',
    ...data.projects.map((p) => `- ${p.title}: ${p.tagline || p.description}${p.githubUrl ? ` (${p.githubUrl})` : ''}`),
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

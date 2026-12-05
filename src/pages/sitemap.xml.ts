import type { APIRoute } from 'astro';
import { getPortfolioData, type RuntimeEnv } from '../lib/strapi';

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site, locals }) => {
  const origin = (site?.toString() || 'https://shreesh.algoqx.tech').replace(/\/$/, '');
  const runtimeEnv = (locals as { runtime?: { env?: RuntimeEnv } }).runtime?.env;
  const data = await getPortfolioData(runtimeEnv);

  const staticPaths = ['/', '/blog', '/work', '/projects', '/now', '/stack', '/uses'];
  const urls: { loc: string; lastmod?: string; changefreq: string; priority: string }[] = staticPaths.map((p) => ({
    loc: `${origin}${p}`,
    changefreq: p === '/' || p === '/blog' || p === '/now' ? 'weekly' : 'monthly',
    priority: p === '/' ? '1.0' : '0.8',
  }));

  for (const post of data.thoughts) {
    urls.push({
      loc: `${origin}/blog/${post.slug}`,
      lastmod: (post.updatedAt || post.date)?.slice(0, 10),
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  for (const proj of data.projects) {
    urls.push({
      loc: `${origin}/projects/${proj.slug}`,
      lastmod: proj.updatedAt?.slice(0, 10),
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  return new Response(xml, {
    status: 200,
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};

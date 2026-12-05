import type { APIRoute } from 'astro';
import { withUtm } from '../lib/seo';
import { getPortfolioData, type RuntimeEnv } from '../lib/strapi';

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site, locals }) => {
  const origin = (site?.toString() || 'https://shreesh.algoqx.tech').replace(/\/$/, '');
  const runtimeEnv = (locals as { runtime?: { env?: RuntimeEnv } }).runtime?.env;
  const data = await getPortfolioData(runtimeEnv);

  const items = data.thoughts
    .map((post) => {
      const link = `${origin}/blog/${post.slug}`;
      const pubDate = post.date ? new Date(post.date).toUTCString() : new Date().toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(withUtm(link, 'rss', 'feed', post.slug))}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${escapeXml(pubDate)}</pubDate>
      <description>${escapeXml(post.excerpt || '')}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(data.profile.name)}</title>
    <link>${escapeXml(origin)}</link>
    <description>${escapeXml(`${data.profile.role} · ${data.profile.location}`)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(`${origin}/rss.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    status: 200,
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';

export const GET: APIRoute = async ({ site }) => {
  const origin = (site?.toString() || 'https://shreesh.algoqx.tech').replace(/\/$/, '');
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /oauth/',
    'Disallow: /.well-known/',
    'Disallow: /mcp',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';
import { escapeHtml } from '../lib/oauth';

export const GET: APIRoute = async ({ url }) => {
  const title = (url.searchParams.get('title') || 'sreesanth r aka shreesh').slice(0, 80).toLowerCase();
  const subtitle = (url.searchParams.get('subtitle') || 'backend systems & ai infrastructure').slice(0, 100).toLowerCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#111111" />
  <rect x="48" y="48" width="1104" height="534" rx="16" fill="#141414" stroke="#262626" stroke-width="2" />
  <text x="96" y="130" fill="#ffb454" font-family="ui-monospace, Menlo, monospace" font-size="24"># shreesh.algoqx.tech</text>
  <text x="96" y="310" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="52">${escapeHtml(title)}</text>
  <text x="96" y="375" fill="#b3a690" font-family="ui-monospace, Menlo, monospace" font-size="26">${escapeHtml(subtitle)}</text>
  <line x1="96" y1="485" x2="1104" y2="485" stroke="#262626" stroke-width="2" />
  <text x="96" y="535" fill="#8a7d68" font-family="ui-monospace, Menlo, monospace" font-size="20">astro · cloudflare workers · strapi 5</text>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
  });
};

import type { APIRoute } from 'astro';
import { fetchFreshPortfolioData, PORTFOLIO_CACHE_KEY, type RuntimeEnv } from '../../lib/strapi';

export const POST: APIRoute = async ({ request, locals }) => {
  const runtimeEnv = (locals as { runtime?: { env?: RuntimeEnv } }).runtime?.env;
  const expectedSecret = runtimeEnv?.REVALIDATE_SECRET;

  // Without a configured secret nobody may purge the cache.
  {
    const provided =
      request.headers.get('x-revalidate-secret') ||
      new URL(request.url).searchParams.get('secret');
    if (!expectedSecret || provided !== expectedSecret) {
      return new Response(JSON.stringify({ ok: false, error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  const kv = runtimeEnv?.PORTFOLIO_CACHE;
  if (kv) {
    await kv.delete(PORTFOLIO_CACHE_KEY);
    const fresh = await fetchFreshPortfolioData(runtimeEnv);
    await kv.put(PORTFOLIO_CACHE_KEY, JSON.stringify(fresh), { expirationTtl: 300 });
  }

  return new Response(JSON.stringify({ ok: true, revalidated: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

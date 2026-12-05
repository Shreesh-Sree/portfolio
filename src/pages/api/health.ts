import type { APIRoute } from 'astro';
import { getPortfolioData, type RuntimeEnv } from '../../lib/strapi';

export const GET: APIRoute = async ({ locals }) => {
  const runtimeEnv = (locals as { runtime?: { env?: RuntimeEnv } }).runtime?.env;
  try {
    const data = await getPortfolioData(runtimeEnv);
    return new Response(
      JSON.stringify({
        ok: true,
        kv: runtimeEnv?.PORTFOLIO_CACHE ? 'bound' : 'unbound',
        strapi: data.profile?.name ? 'ok' : 'empty',
        counts: {
          projects: data.projects.length,
          works: data.experiences.length,
          posts: data.thoughts.length,
          uses: data.uses.length,
          stacks: data.stacks.length,
        },
        timestamp: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      }
    );
  } catch (err) {
    console.error('health check failed', err);
    return new Response(
      JSON.stringify({
        ok: false,
        error: 'Health check failed',
        timestamp: new Date().toISOString(),
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
      }
    );
  }
};

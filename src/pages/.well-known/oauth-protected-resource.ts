import type { APIRoute } from 'astro';
import { jsonResponse, MCP_RESOURCE, OAUTH_ISSUER } from '../../lib/oauth';

export const GET: APIRoute = async () =>
  jsonResponse({
    resource: MCP_RESOURCE,
    authorization_servers: [OAUTH_ISSUER],
    bearer_methods_supported: ['header'],
    scopes_supported: ['mcp'],
  });

export const OPTIONS: APIRoute = async () => new Response(null, { status: 204, headers: jsonResponse({}).headers });

import type { APIRoute } from 'astro';
import { getRuntimeEnv, jsonResponse, OAUTH_ISSUER } from '../lib/oauth';

const RESOURCE_METADATA_HEADER = `Bearer resource_metadata="${OAUTH_ISSUER}/.well-known/oauth-protected-resource"`;

async function handleMcpRequest(request: Request, locals: unknown): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, Accept, mcp-session-id, mcp-protocol-version',
      },
    });
  }

  const env = getRuntimeEnv(locals);
  const kv = env?.PORTFOLIO_CACHE;
  const authHeader = request.headers.get('authorization') || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!bearer || !kv) {
    return jsonResponse(
      { jsonrpc: '2.0', error: { code: -32000, message: 'OAuth authentication required' }, id: null },
      401,
      { 'WWW-Authenticate': RESOURCE_METADATA_HEADER }
    );
  }

  const tokenRecord = await kv.get(`oauth:token:${bearer}`, 'json');
  if (!tokenRecord) {
    return jsonResponse(
      { jsonrpc: '2.0', error: { code: -32000, message: 'Invalid or expired OAuth token' }, id: null },
      401,
      { 'WWW-Authenticate': RESOURCE_METADATA_HEADER }
    );
  }

  const strapiAdminToken = env?.STRAPI_ADMIN_TOKEN || '';
  if (!strapiAdminToken) {
    return jsonResponse(
      { jsonrpc: '2.0', error: { code: -32000, message: 'STRAPI_ADMIN_TOKEN secret not configured on Worker' }, id: null },
      500
    );
  }

  const strapiUrl = (env?.STRAPI_API_URL || 'https://cms.stjosephsplacements.in').replace(/\/$/, '');
  const forwardHeaders = new Headers();
  forwardHeaders.set('Authorization', `Bearer ${strapiAdminToken}`);

  for (const name of ['content-type', 'accept', 'mcp-session-id', 'mcp-protocol-version']) {
    const val = request.headers.get(name);
    if (val) forwardHeaders.set(name, val);
  }

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  const upstream = await fetch(`${strapiUrl}/mcp`, {
    method: request.method,
    headers: forwardHeaders,
    body: hasBody ? await request.arrayBuffer() : undefined,
  });

  const respHeaders = new Headers(upstream.headers);
  respHeaders.set('Access-Control-Allow-Origin', '*');
  respHeaders.set('Cache-Control', 'no-store');

  return new Response(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: respHeaders,
  });
}

export const GET: APIRoute = ({ request, locals }) => handleMcpRequest(request, locals);
export const POST: APIRoute = ({ request, locals }) => handleMcpRequest(request, locals);
export const DELETE: APIRoute = ({ request, locals }) => handleMcpRequest(request, locals);
export const OPTIONS: APIRoute = ({ request, locals }) => handleMcpRequest(request, locals);

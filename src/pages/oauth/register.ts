import { runtimeEnv } from '../../lib/env';
import type { APIRoute } from 'astro';
import { jsonResponse, randomToken } from '../../lib/oauth';

export const POST: APIRoute = async ({ request }) => {
  const env = runtimeEnv;
  const kv = env?.PORTFOLIO_CACHE;
  if (!kv) {
    return jsonResponse({ error: 'server_error', error_description: 'KV binding missing' }, 500);
  }

  let body: { client_name?: string; redirect_uris?: string[]; grant_types?: string[]; response_types?: string[] };
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'invalid_client_metadata', error_description: 'Invalid JSON' }, 400);
  }

  const redirectUris = Array.isArray(body.redirect_uris) ? body.redirect_uris : [];
  if (redirectUris.length === 0 || !redirectUris.every((u) => /^https:\/\/|^http:\/\/localhost(:\d+)?\//.test(u))) {
    return jsonResponse({ error: 'invalid_redirect_uri', error_description: 'Valid HTTPS or localhost redirect_uri required' }, 400);
  }

  const clientId = `mcp_${randomToken(18)}`;
  const clientSecret = randomToken(32);
  const record = {
    client_id: clientId,
    client_secret: clientSecret,
    client_name: body.client_name || 'MCP Client',
    redirect_uris: redirectUris,
    grant_types: body.grant_types || ['authorization_code', 'refresh_token'],
    response_types: body.response_types || ['code'],
    created_at: Date.now(),
  };

  await kv.put(`oauth:client:${clientId}`, JSON.stringify(record), { expirationTtl: 60 * 60 * 24 * 30 });

  return jsonResponse(
    {
      client_id: clientId,
      client_secret: clientSecret,
      client_name: record.client_name,
      redirect_uris: record.redirect_uris,
      grant_types: record.grant_types,
      response_types: record.response_types,
      token_endpoint_auth_method: 'none',
    },
    201
  );
};

export const OPTIONS: APIRoute = async () => new Response(null, { status: 204, headers: jsonResponse({}).headers });

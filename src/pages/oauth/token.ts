import { runtimeEnv } from '../../lib/env';
import type { APIRoute } from 'astro';
import { jsonResponse, randomToken, sha256Base64Url, timingSafeEqual } from '../../lib/oauth';

interface AuthCodeRecord {
  client_id: string;
  redirect_uri: string;
  code_challenge: string;
  scope: string;
}

interface RefreshRecord {
  client_id: string;
  scope: string;
}

export const POST: APIRoute = async ({ request }) => {
  const env = runtimeEnv;
  const kv = env?.PORTFOLIO_CACHE;
  if (!kv) return jsonResponse({ error: 'server_error' }, 500);

  const contentType = request.headers.get('content-type') || '';
  let params: URLSearchParams;
  if (contentType.includes('application/json')) {
    const json = (await request.json().catch(() => ({}))) as Record<string, string>;
    params = new URLSearchParams(json);
  } else {
    params = new URLSearchParams(await request.text());
  }

  const grantType = params.get('grant_type');

  if (grantType === 'authorization_code') {
    const code = params.get('code') || '';
    const redirectUri = params.get('redirect_uri') || '';
    const codeVerifier = params.get('code_verifier') || '';

    const record = await kv.get<AuthCodeRecord>(`oauth:code:${code}`, 'json');
    if (!record) return jsonResponse({ error: 'invalid_grant', error_description: 'Invalid or expired code' }, 400);

    await kv.delete(`oauth:code:${code}`);

    if (record.redirect_uri !== redirectUri) {
      return jsonResponse({ error: 'invalid_grant', error_description: 'redirect_uri mismatch' }, 400);
    }

    const computedChallenge = await sha256Base64Url(codeVerifier);
    if (!timingSafeEqual(computedChallenge, record.code_challenge)) {
      return jsonResponse({ error: 'invalid_grant', error_description: 'PKCE verification failed' }, 400);
    }

    const accessToken = randomToken(32);
    const refreshToken = randomToken(32);
    const ttl = 60 * 60 * 24 * 30; // 30 days

    await Promise.all([
      kv.put(`oauth:token:${accessToken}`, JSON.stringify({ client_id: record.client_id, scope: record.scope }), { expirationTtl: ttl }),
      kv.put(`oauth:refresh:${refreshToken}`, JSON.stringify({ client_id: record.client_id, scope: record.scope }), { expirationTtl: ttl }),
    ]);

    return jsonResponse({
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: ttl,
      refresh_token: refreshToken,
      scope: record.scope,
    });
  }

  if (grantType === 'refresh_token') {
    const refreshToken = params.get('refresh_token') || '';
    const rec = await kv.get<RefreshRecord>(`oauth:refresh:${refreshToken}`, 'json');
    if (!rec) return jsonResponse({ error: 'invalid_grant', error_description: 'Invalid refresh_token' }, 400);

    const accessToken = randomToken(32);
    const ttl = 60 * 60 * 24 * 30;
    await kv.put(`oauth:token:${accessToken}`, JSON.stringify(rec), { expirationTtl: ttl });

    return jsonResponse({
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: ttl,
      refresh_token: refreshToken,
      scope: rec.scope,
    });
  }

  return jsonResponse({ error: 'unsupported_grant_type' }, 400);
};

export const OPTIONS: APIRoute = async () => new Response(null, { status: 204, headers: jsonResponse({}).headers });

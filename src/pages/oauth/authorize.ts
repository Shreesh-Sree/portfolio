import type { APIRoute } from 'astro';
import { escapeHtml, getRuntimeEnv, randomToken, timingSafeEqual } from '../../lib/oauth';

interface OAuthClient {
  client_id: string;
  client_name?: string;
  redirect_uris: string[];
}

function renderAuthorizePage(params: {
  clientId: string;
  clientName: string;
  redirectUri: string;
  state: string;
  codeChallenge: string;
  codeChallengeMethod: string;
  scope: string;
  error?: string;
}) {
  const html = `<!doctype html>
<html lang="en" class="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>authorize mcp — shreesh.algoqx.tech</title>
  <style>
    body { margin:0; min-height:100vh; display:grid; place-items:center; background:#111111; color:#d1d5db; font-family:ui-monospace,SFMono-Regular,Menlo,monospace; padding:24px; }
    .card { width:100%; max-width:420px; border:1px solid #262626; border-radius:10px; padding:24px; background:#161616; }
    h1 { margin:0 0 8px; font-size:18px; color:#fff; }
    .accent { color:#c4b5fd; }
    p { margin:0 0 16px; font-size:13px; color:#9ca3af; line-height:1.5; }
    .err { margin-bottom:14px; padding:10px 12px; border-radius:6px; background:rgba(239,68,68,.12); border:1px solid rgba(239,68,68,.35); color:#fca5a5; font-size:12px; }
    label { display:block; font-size:12px; color:#9ca3af; margin-bottom:6px; }
    input[type=password] { width:100%; box-sizing:border-box; padding:10px 12px; border-radius:6px; border:1px solid #333; background:#111; color:#fff; font-family:inherit; font-size:14px; margin-bottom:16px; }
    button { width:100%; padding:10px 14px; border-radius:6px; border:0; background:#c4b5fd; color:#111; font-family:inherit; font-weight:600; font-size:13px; cursor:pointer; }
    button:hover { opacity:0.9; }
  </style>
</head>
<body>
  <div class="card">
    <h1><span class="accent">#</span> authorize strapi mcp</h1>
    <p><strong>${escapeHtml(params.clientName)}</strong> requests access to your Strapi CMS MCP server.</p>
    <p>After approval you are sent to <strong>${escapeHtml(new URL(params.redirectUri).host)}</strong>. Cancel if you do not recognise it.</p>
    ${params.error ? `<div class="err">${escapeHtml(params.error)}</div>` : ''}
    <form method="POST" action="/oauth/authorize">
      <input type="hidden" name="client_id" value="${escapeHtml(params.clientId)}" />
      <input type="hidden" name="redirect_uri" value="${escapeHtml(params.redirectUri)}" />
      <input type="hidden" name="state" value="${escapeHtml(params.state)}" />
      <input type="hidden" name="code_challenge" value="${escapeHtml(params.codeChallenge)}" />
      <input type="hidden" name="code_challenge_method" value="${escapeHtml(params.codeChallengeMethod)}" />
      <input type="hidden" name="scope" value="${escapeHtml(params.scope)}" />
      <label for="passphrase">mcp oauth passphrase</label>
      <input id="passphrase" name="passphrase" type="password" required autofocus autocomplete="current-password" />
      <button type="submit">approve &amp; connect</button>
    </form>
  </div>
</body>
</html>`;
  return new Response(html, {
    status: params.error ? 401 : 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

async function validateClientAndParams(
  env: ReturnType<typeof getRuntimeEnv>,
  clientId: string,
  redirectUri: string,
  codeChallenge: string,
  codeChallengeMethod: string
): Promise<{ ok: true; clientName: string } | { ok: false; message: string }> {
  const kv = env?.PORTFOLIO_CACHE;
  if (!kv) return { ok: false, message: 'Server KV cache unavailable' };
  if (!clientId || !redirectUri) return { ok: false, message: 'Missing client_id or redirect_uri' };
  if (!codeChallenge || (codeChallengeMethod && codeChallengeMethod !== 'S256')) {
    return { ok: false, message: 'PKCE S256 code_challenge required' };
  }

  const client = await kv.get<OAuthClient>(`oauth:client:${clientId}`, 'json');
  if (client) {
    if (!client.redirect_uris.includes(redirectUri)) {
      return { ok: false, message: 'Unregistered redirect_uri' };
    }
    return { ok: true, clientName: client.client_name || clientId };
  }

  // Allow ChatGPT redirect URIs even if DCR record expired
  if (/^https:\/\/(chatgpt\.com|chat\.openai\.com)\//.test(redirectUri)) {
    return { ok: true, clientName: 'ChatGPT' };
  }

  return { ok: false, message: 'Unknown client_id' };
}

export const GET: APIRoute = async ({ request, locals }) => {
  const url = new URL(request.url);
  const clientId = url.searchParams.get('client_id') || '';
  const redirectUri = url.searchParams.get('redirect_uri') || '';
  const state = url.searchParams.get('state') || '';
  const codeChallenge = url.searchParams.get('code_challenge') || '';
  const codeChallengeMethod = url.searchParams.get('code_challenge_method') || 'S256';
  const scope = url.searchParams.get('scope') || 'mcp';

  const env = getRuntimeEnv(locals);
  const check = await validateClientAndParams(env, clientId, redirectUri, codeChallenge, codeChallengeMethod);
  if (!check.ok) {
    return new Response(check.message, { status: 400 });
  }

  return renderAuthorizePage({
    clientId,
    clientName: check.clientName,
    redirectUri,
    state,
    codeChallenge,
    codeChallengeMethod,
    scope,
  });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const env = getRuntimeEnv(locals);
  const form = await request.formData();
  const clientId = String(form.get('client_id') || '');
  const redirectUri = String(form.get('redirect_uri') || '');
  const state = String(form.get('state') || '');
  const codeChallenge = String(form.get('code_challenge') || '');
  const codeChallengeMethod = String(form.get('code_challenge_method') || 'S256');
  const scope = String(form.get('scope') || 'mcp');
  const passphrase = String(form.get('passphrase') || '');

  const check = await validateClientAndParams(env, clientId, redirectUri, codeChallenge, codeChallengeMethod);
  if (!check.ok) {
    return new Response(check.message, { status: 400 });
  }

  // shortcut: KV counts are eventually consistent, so this only slows guessing; use the rate limiting binding for a hard cap
  const attemptsKey = `oauth:attempts:${request.headers.get('cf-connecting-ip') || 'unknown'}`;
  const attempts = Number(await env!.PORTFOLIO_CACHE!.get(attemptsKey)) || 0;
  if (attempts >= 5) return new Response('Too many attempts. Try again in 15 minutes.', { status: 429 });

  const expectedPass = env?.MCP_OAUTH_PASSWORD || '';
  if (!expectedPass || !timingSafeEqual(passphrase, expectedPass)) {
    await env!.PORTFOLIO_CACHE!.put(attemptsKey, String(attempts + 1), { expirationTtl: 900 });
    return renderAuthorizePage({
      clientId,
      clientName: check.clientName,
      redirectUri,
      state,
      codeChallenge,
      codeChallengeMethod,
      scope,
      error: 'Invalid passphrase.',
    });
  }

  const code = randomToken(32);
  await env!.PORTFOLIO_CACHE!.put(
    `oauth:code:${code}`,
    JSON.stringify({
      client_id: clientId,
      redirect_uri: redirectUri,
      code_challenge: codeChallenge,
      scope,
    }),
    { expirationTtl: 180 }
  );

  const dest = new URL(redirectUri);
  dest.searchParams.set('code', code);
  if (state) dest.searchParams.set('state', state);

  return Response.redirect(dest.toString(), 302);
};

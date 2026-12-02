import type { APIRoute } from 'astro';
import { jsonResponse, OAUTH_ISSUER } from '../../lib/oauth';

export const GET: APIRoute = async () =>
  jsonResponse({
    issuer: OAUTH_ISSUER,
    authorization_endpoint: `${OAUTH_ISSUER}/oauth/authorize`,
    token_endpoint: `${OAUTH_ISSUER}/oauth/token`,
    registration_endpoint: `${OAUTH_ISSUER}/oauth/register`,
    response_types_supported: ['code'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    code_challenge_methods_supported: ['S256'],
    token_endpoint_auth_methods_supported: ['none', 'client_secret_post', 'client_secret_basic'],
    scopes_supported: ['mcp'],
  });

export const OPTIONS: APIRoute = async () => new Response(null, { status: 204, headers: jsonResponse({}).headers });

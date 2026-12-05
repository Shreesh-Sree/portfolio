import { defineMiddleware } from 'astro:middleware';

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  const headers = new Headers(response.headers);
  const path = context.url.pathname;

  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'DENY');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  headers.set('X-Permitted-Cross-Domain-Policies', 'none');

  if (headers.get('content-type')?.includes('text/html') && !path.startsWith('/oauth/')) {
    headers.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://api.fontshare.com https://fonts.googleapis.com; font-src 'self' https://cdn.fontshare.com https://api.fontshare.com https://fonts.gstatic.com data:; img-src 'self' https: data:; connect-src 'self' https://cloudflareinsights.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    );
  }

  if (path.startsWith('/_astro/') || path.startsWith('/fonts/')) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (
    path === '/sitemap.xml' ||
    path === '/robots.txt' ||
    path === '/rss.xml' ||
    path === '/llms.txt' ||
    path === '/og.svg' ||
    path === '/og.png' ||
    path === '/favicon.svg'
  ) {
    headers.set('Cache-Control', 'public, max-age=300');
  } else if (headers.get('content-type')?.includes('text/html')) {
    headers.set('Cache-Control', 'no-store, max-age=0');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
});

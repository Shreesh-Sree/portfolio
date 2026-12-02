/**
 * Lightweight HTML sanitizer for Markdown output running in Cloudflare Workers.
 * Strips dangerous tags, inline event handlers, and javascript:/data: URLs.
 */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<(script|iframe|object|embed|style|form|input|button|textarea|select)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|meta|link|base)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript|data):[^"']*\2/gi, '$1="#"');
}

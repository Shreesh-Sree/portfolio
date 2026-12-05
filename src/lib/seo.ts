// Search results cut descriptions off at about 160 characters; end on a whole word.
export function metaDescription(text: string, limit = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, clean.lastIndexOf(' ', limit - 1)).replace(/[,;:.]$/, '')}…`;
}

// Tags a link so analytics can tell where a visit came from. Canonical URLs stay untagged.
export function withUtm(url: string, source: string, medium: string, campaign: string): string {
  const tagged = new URL(url);
  for (const [key, value] of Object.entries({ utm_source: source, utm_medium: medium, utm_campaign: campaign })) {
    tagged.searchParams.set(key, value);
  }
  return tagged.toString();
}

export function breadcrumbs(origin: string, path: string, title: string) {
  const parts = path.split('/').filter(Boolean);
  if (!parts.length) return null;
  const trail = [{ name: 'home', item: origin }, ...parts.map((part, i) => ({ name: i === parts.length - 1 ? title : part, item: `${origin}/${parts.slice(0, i + 1).join('/')}` }))];
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: trail.map((entry, i) => ({ '@type': 'ListItem', position: i + 1, ...entry })) };
}

// JSON inside a script tag: escaping "<" stops CMS text from closing the tag.
export const jsonForScript = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

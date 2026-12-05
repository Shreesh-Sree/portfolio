// Items named in `order` come first, in that order; the rest keep their CMS order.
export function ranked<T>(items: T[], order: string[] = [], key: (item: T) => string): T[] {
  const rank = (item: T) => order.indexOf(key(item)) + 1 || order.length + 1;
  return [...items].sort((a, b) => rank(a) - rank(b));
}

export const githubUser = (url?: string) => url?.match(/github\.com\/([^/?#]+)/i)?.[1];

// Work whose CMS `type` is listed here is a side hustle; `home.sideTypes` in the CMS replaces the default.
export function splitWork<T extends { type?: string }>(work: T[], sideTypes = ['technical writing', 'open source']) {
  const isSide = (w: T) => sideTypes.includes(w.type?.toLowerCase() ?? '');
  return { professional: work.filter((w) => !isSide(w)), side: work.filter(isSide) };
}

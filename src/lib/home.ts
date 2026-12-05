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

// These pages were folded into the home page; links to them point at the matching section.
const folded: Record<string, string> = { '/work': '/#work', '/stack': '/#stack', '/now': '/#now', '/uses': '/' };
export const sectionHref = (href: string) => folded[href] ?? href;

// "Title: detail" or "Title, detail" lines from the CMS become a heading with its proof underneath.
export function headline(line: string) {
  const at = line.includes(': ') ? line.indexOf(': ') : line.indexOf(', ');
  return at < 0 ? { title: line, detail: '' } : { title: line.slice(0, at), detail: line.slice(at + 2) };
}
// splits "School. Degree" without breaking on short abbreviations such as "St."
export const sentences = (text: string) => text.split(/(?<=\w{4})\. /).map((s) => s.replace(/\.$/, ''));

// Education reads "School. Degree, CGPA x, expected month". Awards that name the school belong beside it.
export function schooling(education: string, awards: string[]) {
  const [school, rest = ''] = sentences(education);
  const [degree, ...facts] = rest.split(', ');
  const name = school.split(' College')[0];
  return { school, degree, facts, there: awards.filter((a) => a.includes(name)), elsewhere: awards.filter((a) => !a.includes(name)) };
}

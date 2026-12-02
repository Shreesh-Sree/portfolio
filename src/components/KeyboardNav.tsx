import { useEffect } from 'react';

export default function KeyboardNav() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable) return;

      const map: Record<string, string> = {
        h: '/',
        b: '/blog',
        w: '/work',
        p: '/projects',
        n: '/now',
        s: '/stack',
        u: '/uses',
      };
      const dest = map[e.key.toLowerCase()];
      if (dest && window.location.pathname !== dest) {
        window.location.href = dest;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return null;
}

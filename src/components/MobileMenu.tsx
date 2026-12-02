import { useEffect, useState } from 'react';
import type { NavItem } from '../lib/strapi';

interface Props {
  nav: NavItem[];
  currentPath: string;
}

export default function MobileMenu({ nav, currentPath }: Props) {
  const [open, setOpen] = useState(false);

  const activeItem =
    nav.find((item) => (item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href))) ??
    nav[0];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="sm:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        className="inline-flex items-center gap-2 font-mono text-xs text-neutral-200 px-2.5 py-1.5 rounded-md border border-neutral-800 bg-neutral-900/50 hover:border-accent/50 transition-colors cursor-pointer"
      >
        <svg className="w-4 h-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          {open ? (
            <path d="M18 6L6 18M6 6l12 12" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
        <span>{activeItem?.label || 'menu'}</span>
      </button>

      {open && (
        <div className="mt-3 rounded-xl border border-neutral-800 bg-[#141414]/95 backdrop-blur-md p-2 space-y-1 shadow-xl shadow-black/60">
          {nav.map((item) => {
            const active = item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href);
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                  active ? 'bg-neutral-800/80 text-white font-medium' : 'text-neutral-400 hover:bg-neutral-900 hover:text-accent'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <span className="font-mono text-xs text-neutral-500">[{item.key}]</span>
                  <span>{item.label}</span>
                </span>
                {active && <span className="w-1.5 h-1.5 rounded-full bg-accent" aria-hidden="true" />}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

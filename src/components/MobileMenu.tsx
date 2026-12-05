import { useEffect, useState } from 'react';
import { pixel } from '../lib/pixel';
import type { NavItem } from '../lib/strapi';

interface Props {
  nav: NavItem[];
  currentPath: string;
}

export default function MobileMenu({ nav, currentPath }: Props) {
  const [open, setOpen] = useState(false);

  const activeItem =
    nav.find((item) => (item.href === '/' ? currentPath === '/' : currentPath.startsWith(item.href)));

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
        aria-label={`${activeItem?.label || 'menu'}, ${open ? 'close' : 'open'} navigation`}
        className="inline-flex items-center gap-2 font-mono text-xs text-neutral-200 px-2.5 py-1.5 rounded-md border border-neutral-800 bg-neutral-900/50 hover:border-accent/50 transition-colors cursor-pointer"
      >
        <span className="px text-accent" aria-hidden="true" dangerouslySetInnerHTML={{ __html: open ? pixel.close : pixel.menu }} />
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
                  {item.key && <span className="font-mono text-xs text-neutral-500">[{item.key}]</span>}
                  <span>{item.label}</span>
                </span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

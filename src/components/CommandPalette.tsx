import { useEffect, useMemo, useState } from 'react';
import { pixel } from '../lib/pixel';

export interface CommandEntry {
  id: string;
  group: string;
  label: string;
  hint?: string;
  href: string;
  external?: boolean;
}

interface Props {
  entries: CommandEntry[];
}

export default function CommandPalette({ entries }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.label.toLowerCase().includes(q) ||
        e.group.toLowerCase().includes(q) ||
        (e.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [entries, query]);

  useEffect(() => {
    setSelected(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (!open) return;
      if (e.key === 'Escape') {
        setOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((i) => (filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selected]) {
        e.preventDefault();
        const item = filtered[selected];
        setOpen(false);
        if (item.external) {
          window.open(item.href, '_blank', 'noreferrer');
        } else {
          window.location.href = item.href;
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selected]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 font-mono text-[11px] text-neutral-400 hover:text-accent px-2.5 py-1 rounded-md border border-neutral-800/80 bg-neutral-900/40 hover:border-accent/40 transition-colors cursor-pointer"
        aria-label="Open command palette"
      >
        <span className="px" aria-hidden="true" dangerouslySetInnerHTML={{ __html: pixel.search }} />
        <span>search</span>
        <kbd className="text-neutral-500">⌘k</kbd>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[14vh] px-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <div
            className="w-full max-w-lg rounded-xl border border-neutral-800 bg-[#141414] shadow-2xl shadow-black/70 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 px-4 py-3 border-b border-neutral-800/80">
              <span className="font-mono text-xs text-accent">#</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="jump to page, post, project, or link..."
                autoFocus
                className="w-full bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="font-mono text-[11px] text-neutral-500 hover:text-neutral-300"
              >
                esc
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="py-6 text-center font-mono text-xs text-neutral-500">no matches found</p>
              ) : (
                filtered.map((item, idx) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noreferrer' : undefined}
                    onMouseEnter={() => setSelected(idx)}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      idx === selected ? 'bg-neutral-800/80 text-white' : 'text-neutral-300 hover:bg-neutral-900'
                    }`}
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-accent/80 shrink-0 w-16">
                        {item.group}
                      </span>
                      <span className="truncate">{item.label.toLowerCase()}</span>
                    </div>
                    {item.hint && (
                      <span className="font-mono text-[11px] text-neutral-500 shrink-0 truncate max-w-[16ch]">
                        {item.hint.toLowerCase()}
                      </span>
                    )}
                  </a>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

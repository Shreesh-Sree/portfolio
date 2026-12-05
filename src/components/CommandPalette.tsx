import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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

const headings: Record<string, string> = { page: 'pages', blog: 'writing', project: 'projects', link: 'elsewhere' };

export default function CommandPalette({ entries }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const list = useRef<HTMLDivElement>(null);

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
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  // The page behind must not scroll while the list is open.
  useEffect(() => {
    document.documentElement.classList.toggle('palette-open', open);
    return () => document.documentElement.classList.remove('palette-open');
  }, [open]);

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

      {/* Rendered on the body: inside the blurred header a fixed overlay is trapped in the header's box. */}
      {open && createPortal(
        <div className="finder" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label="Search this site">
          <div className="finder-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="finder-field">
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="where to?" aria-label="Search" autoFocus />
              <button type="button" onClick={() => setOpen(false)}>close</button>
            </div>
            <div className="finder-list" ref={list} data-lenis-prevent>
              {filtered.length === 0 && <p className="finder-empty">nothing matches “{query}”</p>}
              {filtered.map((item, idx) => (
                <div key={item.id}>
                  {item.group !== filtered[idx - 1]?.group && <p className="finder-group">{headings[item.group] ?? item.group}</p>}
                  <a href={item.href} target={item.external ? '_blank' : undefined} rel={item.external ? 'noreferrer' : undefined} aria-selected={idx === selected} onMouseMove={() => setSelected(idx)} onClick={() => setOpen(false)}>
                    <span>{item.label.toLowerCase()}</span>
                    {item.hint && item.group === 'project' && <small>{item.hint.toLowerCase()}</small>}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

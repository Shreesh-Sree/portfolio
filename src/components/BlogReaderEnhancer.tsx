import { useEffect, useState } from 'react';

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

interface Props {
  headings: TocHeading[];
  wordCount: number;
  url: string;
}

export default function BlogReaderEnhancer({ headings, wordCount, url }: Props) {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');
  const [copiedLink, setCopiedLink] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');

  // Scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active heading observer for Table of Contents
  useEffect(() => {
    if (headings.length === 0) return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target?.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  // Inject Copy buttons into every <pre> code block (Aceternity / 21st.dev style)
  useEffect(() => {
    const pres = document.querySelectorAll<HTMLPreElement>('.prose-minimal pre');
    pres.forEach((pre) => {
      if (pre.dataset.copyAttached === 'true') return;
      pre.dataset.copyAttached = 'true';
      pre.style.position = 'relative';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'copy';
      btn.className =
        'code-copy-btn font-mono text-[11px] px-2 py-1 rounded border border-neutral-800 bg-neutral-900/90 text-neutral-400 hover:text-accent hover:border-accent/50 transition-colors';
      btn.addEventListener('click', async () => {
        const code = pre.querySelector('code')?.textContent ?? pre.textContent ?? '';
        try {
          await navigator.clipboard.writeText(code);
          btn.textContent = 'copied ✓';
          setTimeout(() => {
            btn.textContent = 'copy';
          }, 1600);
        } catch {
          btn.textContent = 'failed';
        }
      });
      pre.appendChild(btn);
    });
  }, []);

  // Apply font size to prose container
  useEffect(() => {
    const prose = document.querySelector<HTMLElement>('.prose-minimal');
    if (!prose) return;
    const sizes: Record<'sm' | 'md' | 'lg', string> = {
      sm: '14px',
      md: '15.5px',
      lg: '17px',
    };
    prose.style.fontSize = sizes[fontSize];
  }, [fontSize]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url || window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <>
      {/* Magic UI-style Top Progress Beam */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#c4b5fd]/40 via-[#c4b5fd] to-white transition-[width] duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Interactive Reader Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-800/80 bg-neutral-900/35 px-4 py-2.5 font-mono text-xs text-neutral-400">
        <div className="flex items-center gap-3">
          <span>{wordCount.toLocaleString()} words</span>
          <span className="text-neutral-700" aria-hidden="true">·</span>
          <span>{Math.round(progress)}% read</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-md border border-neutral-800 bg-neutral-950/60 p-0.5" role="group" aria-label="Text size">
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontSize(sz)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  fontSize === sz ? 'bg-neutral-800 text-accent' : 'text-neutral-500 hover:text-neutral-200'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyLink}
            className="px-2.5 py-1 rounded-md border border-neutral-800 bg-neutral-950/60 hover:border-accent/50 hover:text-accent transition-colors"
          >
            {copiedLink ? 'link copied ✓' : 'copy link'}
          </button>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-2 py-1 rounded-md border border-neutral-800 bg-neutral-950/60 hover:border-accent/50 hover:text-accent transition-colors"
            title="Scroll to top"
          >
            ↑ top
          </button>
        </div>
      </div>

      {/* Collapsible / Clean Table of Contents */}
      {headings.length > 1 && (
        <details className="rounded-xl border border-neutral-800/80 bg-neutral-900/25 px-4 py-3 group" open>
          <summary className="cursor-pointer list-none font-mono text-xs text-neutral-400 flex items-center justify-between select-none">
            <span>
              <span className="text-accent mr-1.5">#</span> on this page
            </span>
            <span className="text-neutral-600 group-open:rotate-90 transition-transform duration-150">›</span>
          </summary>
          <nav aria-label="Table of contents" className="mt-3 space-y-1.5 border-t border-neutral-800/70 pt-3">
            {headings.map((h) => (
              <a
                key={h.id}
                href={`#${h.id}`}
                className={`block font-mono text-xs transition-colors truncate ${
                  h.level >= 3 ? 'pl-4' : ''
                } ${activeId === h.id ? 'text-accent' : 'text-neutral-500 hover:text-neutral-200'}`}
              >
                {activeId === h.id ? '→ ' : '· '}
                {h.text.toLowerCase()}
              </a>
            ))}
          </nav>
        </details>
      )}
    </>
  );
}

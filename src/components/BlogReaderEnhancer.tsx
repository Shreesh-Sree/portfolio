import { useEffect, useState } from 'react';

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

interface Props {
  headings: TocHeading[];
  wordCount: number;
  readTime: string;
  url: string;
  rawMarkdown: string;
}

export default function BlogReaderEnhancer({ headings, wordCount, readTime, url, rawMarkdown }: Props) {
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? '');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMd, setCopiedMd] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [lightboxSrc, setLightboxSrc] = useState<{ src: string; alt: string } | null>(null);
  const [zoom, setZoom] = useState(1);

  // Scroll progress tracking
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

  // Scroll-spy for Table of Contents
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
      { rootMargin: '-12% 0px -72% 0px', threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [headings]);

  // Highlight active desktop sidebar TOC link
  useEffect(() => {
    const links = document.querySelectorAll<HTMLAnchorElement>('[data-toc-id]');
    links.forEach((link) => {
      const isMatch = link.dataset.tocId === activeId;
      link.style.color = isMatch ? '#c4b5fd' : '';
    });
  }, [activeId]);

  // Focus / Zen reading mode toggle (dims nav, footer, sidebar)
  useEffect(() => {
    document.documentElement.classList.toggle('reader-focus', focusMode);
    return () => document.documentElement.classList.remove('reader-focus');
  }, [focusMode]);

  // Keyboard shortcut 'f' for focus mode and 'Escape' for lightbox/focus
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement | null)?.isContentEditable) return;
      if (e.key === 'Escape') {
        setLightboxSrc(null);
        setFocusMode(false);
      } else if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === 'f') {
        setFocusMode((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Enhance code blocks (language bar + copy), heading anchors, and image lightbox
  useEffect(() => {
    const pres = document.querySelectorAll<HTMLPreElement>('.prose-minimal pre');
    pres.forEach((pre) => {
      if (pre.dataset.enhanced === 'true') return;
      pre.dataset.enhanced = 'true';

      const codeEl = pre.querySelector('code');
      const langMatch = codeEl?.className?.match(/language-([a-z0-9_+-]+)/i);
      const lang = langMatch ? langMatch[1].toLowerCase() : 'code';

      const wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrap';

      const bar = document.createElement('div');
      bar.className = 'code-block-bar';

      const label = document.createElement('span');
      label.className = 'code-block-lang';
      label.textContent = lang;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-block-copy';
      btn.textContent = 'copy';
      btn.addEventListener('click', async () => {
        const text = codeEl?.textContent ?? pre.textContent ?? '';
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = 'copied ✓';
          setTimeout(() => {
            btn.textContent = 'copy';
          }, 1600);
        } catch {
          btn.textContent = 'failed';
        }
      });

      bar.appendChild(label);
      bar.appendChild(btn);

      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(bar);
      wrapper.appendChild(pre);
    });

    const headingEls = document.querySelectorAll<HTMLElement>('.prose-minimal h2[id], .prose-minimal h3[id]');
    headingEls.forEach((el) => {
      if (el.dataset.anchorAttached === 'true') return;
      el.dataset.anchorAttached = 'true';
      const anchor = document.createElement('a');
      anchor.href = `#${el.id}`;
      anchor.className = 'heading-anchor';
      anchor.setAttribute('aria-label', `Link to ${el.textContent || 'section'}`);
      anchor.textContent = '#';
      anchor.addEventListener('click', () => {
        const full = `${window.location.origin}${window.location.pathname}#${el.id}`;
        navigator.clipboard?.writeText(full).catch(() => {});
      });
      el.appendChild(anchor);
    });

    const imgs = document.querySelectorAll<HTMLImageElement>('.prose-minimal img');
    imgs.forEach((img) => {
      if (img.dataset.lightboxAttached === 'true') return;
      img.dataset.lightboxAttached = 'true';
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => {
        setZoom(1);
        setLightboxSrc({ src: img.src, alt: img.alt || '' });
      });
    });
  }, []);

  // Reader font size control
  useEffect(() => {
    const prose = document.querySelector<HTMLElement>('.prose-minimal');
    if (!prose) return;
    const sizes: Record<'sm' | 'md' | 'lg', string> = {
      sm: '14.5px',
      md: '16px',
      lg: '17.5px',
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

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(rawMarkdown);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const activeHeading = headings.find((h) => h.id === activeId);
  const showDock = progress > 8;
  const ringCircumference = 2 * Math.PI * 8;
  const ringOffset = ringCircumference - (progress / 100) * ringCircumference;

  return (
    <>
      {/* Top Reading Progress Beam */}
      <div
        className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-[#c4b5fd]/40 via-[#c4b5fd] to-white transition-[width] duration-100"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Compact Inline Reader Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-neutral-800/70 font-mono text-xs text-neutral-500">
        <div className="flex items-center gap-2">
          <span>{wordCount.toLocaleString()} words</span>
          <span aria-hidden="true">·</span>
          <span>{readTime}</span>
          <span aria-hidden="true">·</span>
          <span className="text-neutral-300">{Math.round(progress)}%</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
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
            onClick={() => setFocusMode((v) => !v)}
            className={`px-2 py-1 rounded-md border transition-colors ${
              focusMode
                ? 'border-accent/60 bg-accent/10 text-accent'
                : 'border-neutral-800 bg-neutral-950/60 hover:border-accent/50 hover:text-accent'
            }`}
            title="Toggle distraction-free mode (f)"
          >
            {focusMode ? 'focus: on' : 'focus'}
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="px-2 py-1 rounded-md border border-neutral-800 bg-neutral-950/60 hover:border-accent/50 hover:text-accent transition-colors"
          >
            {copiedMd ? 'md ✓' : 'copy .md'}
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="px-2 py-1 rounded-md border border-neutral-800 bg-neutral-950/60 hover:border-accent/50 hover:text-accent transition-colors"
          >
            {copiedLink ? 'copied ✓' : 'link'}
          </button>
        </div>
      </div>

      {/* Mobile Collapsible TOC */}
      {headings.length > 1 && (
        <details className="lg:hidden rounded-xl border border-neutral-800/80 bg-neutral-900/25 px-4 py-3 group">
          <summary className="cursor-pointer list-none font-mono text-xs text-neutral-400 flex items-center justify-between select-none">
            <span>
              <span className="text-accent mr-1.5">#</span> contents ({headings.length})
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

      {/* Floating Bottom Reading Dock */}
      <div
        className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[calc(100vw-2rem)] transition-all duration-300 ${
          showDock ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2.5 sm:gap-3 rounded-full border border-neutral-800 bg-[#141414]/95 backdrop-blur-md px-3.5 py-2 shadow-xl shadow-black/50 font-mono text-xs text-neutral-300">
          <svg className="w-5 h-5 -rotate-90 shrink-0" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8" fill="none" stroke="#262626" strokeWidth="2" />
            <circle
              cx="10"
              cy="10"
              r="8"
              fill="none"
              stroke="#c4b5fd"
              strokeWidth="2"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
          <span className="sm:hidden text-neutral-300 shrink-0">{Math.round(progress)}%</span>
          {activeHeading && (
            <span className="hidden sm:inline max-w-[28ch] truncate text-neutral-400">
              {activeHeading.text.toLowerCase()}
            </span>
          )}
          <span className="text-neutral-700" aria-hidden="true">|</span>
          <button
            type="button"
            onClick={() => setFocusMode((v) => !v)}
            className={`transition-colors shrink-0 ${focusMode ? 'text-accent' : 'text-neutral-400 hover:text-accent'}`}
          >
            {focusMode ? 'unfocus' : 'focus'}
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="text-neutral-400 hover:text-accent transition-colors shrink-0"
          >
            {copiedLink ? 'copied ✓' : 'share'}
          </button>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="text-neutral-400 hover:text-accent transition-colors shrink-0"
            aria-label="Back to top"
          >
            ↑
          </button>
        </div>
      </div>

      {/* Interactive Image Lightbox with Zoom Controls */}
      {lightboxSrc && (
        <div
          onClick={() => setLightboxSrc(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="mb-3 flex flex-wrap items-center gap-2 rounded-full border border-neutral-800 bg-[#141414]/95 px-3 py-1.5 font-mono text-xs text-neutral-300"
          >
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
              className="px-2 py-0.5 rounded hover:bg-neutral-800 hover:text-accent transition-colors"
              aria-label="Zoom out"
            >
              −
            </button>
            <span className="min-w-[4ch] text-center text-accent">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
              className="px-2 py-0.5 rounded hover:bg-neutral-800 hover:text-accent transition-colors"
              aria-label="Zoom in"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="px-2 py-0.5 rounded hover:bg-neutral-800 hover:text-accent transition-colors"
            >
              reset
            </button>
            <a
              href={lightboxSrc.src}
              target="_blank"
              rel="noreferrer"
              className="px-2 py-0.5 rounded hover:bg-neutral-800 hover:text-accent transition-colors"
            >
              original ↗
            </a>
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              className="px-2 py-0.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
            >
              esc ✕
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-[92vw] max-h-[78vh] overflow-auto rounded-xl border border-neutral-800 bg-[#0d0d0d] p-2"
          >
            <img
              src={lightboxSrc.src}
              alt={lightboxSrc.alt}
              onClick={() => setZoom((z) => (z === 1 ? 1.75 : 1))}
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
              className="max-w-full max-h-[74vh] object-contain transition-transform duration-200 cursor-zoom-in"
            />
          </div>

          {lightboxSrc.alt && (
            <p className="mt-3 font-mono text-xs text-neutral-400 text-center max-w-[70ch]">
              {lightboxSrc.alt}
            </p>
          )}
        </div>
      )}
    </>
  );
}

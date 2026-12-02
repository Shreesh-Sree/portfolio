import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

export default function BorderBeamCard({ children, className = '' }: Props) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-neutral-800/80 bg-neutral-900/30 p-4 sm:p-5 transition-colors hover:border-accent/40 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/45 to-transparent"
        aria-hidden="true"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

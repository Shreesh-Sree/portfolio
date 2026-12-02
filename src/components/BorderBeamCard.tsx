import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  className?: string;
}

export default function BorderBeamCard({ children, className = '' }: Props) {
  return (
    <div className={`border-beam-card relative rounded-xl p-[1px] overflow-hidden ${className}`}>
      <div className="border-beam-glow" aria-hidden="true" />
      <div className="relative z-10 rounded-[11px] bg-[#141414]/95 p-5">{children}</div>
    </div>
  );
}

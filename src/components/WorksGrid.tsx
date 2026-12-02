import { motion } from 'motion/react';
import { ArrowUpRight, GitBranch } from 'lucide-react';
import type { Project } from '../data/portfolio';

interface Props {
  projects: Project[];
}

export default function WorksGrid({ projects }: Props) {
  return (
    <div className="grid gap-3.5 sm:grid-cols-2">
      {projects.map((p, idx) => (
        <motion.article
          key={p.id}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.3, delay: idx * 0.05 }}
          className="group flex flex-col justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/40 p-4 hover:border-zinc-700 hover:bg-zinc-900/80 transition-all"
        >
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-medium text-zinc-100 group-hover:text-emerald-400 transition-colors">
                {p.title}
              </h3>
              <div className="flex items-center gap-2 text-zinc-500">
                {p.githubUrl && (
                  <a
                    href={p.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${p.title} GitHub`}
                    className="hover:text-zinc-200 transition-colors"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                  </a>
                )}
                {p.liveUrl && (
                  <a
                    href={p.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${p.title} Live`}
                    className="hover:text-zinc-200 transition-colors"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>

            <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
              {p.description}
            </p>

            {p.metrics && (
              <p className="mt-2.5 font-mono text-[11px] text-emerald-400/80">
                {p.metrics}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {p.tech.map((t) => (
              <span
                key={t}
                className="rounded-md border border-zinc-800 bg-zinc-950/70 px-2 py-0.5 font-mono text-[11px] text-zinc-400"
              >
                {t}
              </span>
            ))}
          </div>
        </motion.article>
      ))}
    </div>
  );
}

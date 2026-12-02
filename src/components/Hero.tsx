import { motion } from 'motion/react';
import { ArrowUpRight, Mail, Terminal } from 'lucide-react';

interface Props {
  name: string;
  handle: string;
  role: string;
  status: string;
  bio: string;
  email: string;
  github: string;
}

export default function Hero({ name, handle, role, status, bio, email, github }: Props) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="space-y-5"
    >
      <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-1 text-xs font-mono text-zinc-300">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <span>{status}</span>
      </div>

      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-50 sm:text-3xl">
          {name}{' '}
          <span className="font-mono text-base font-normal text-zinc-500">
            (@{handle})
          </span>
        </h1>
        <p className="mt-1 font-mono text-sm text-emerald-400/90">{role}</p>
      </div>

      <p className="leading-relaxed text-zinc-400">{bio}</p>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <a
          href={`mailto:${email}`}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-mono text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800/80 transition-colors"
        >
          <Mail className="h-3.5 w-3.5 text-emerald-400" />
          <span>get in touch</span>
        </a>
        <a
          href={github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800/70 px-3.5 py-2 text-xs font-mono text-zinc-400 hover:border-zinc-700 hover:text-zinc-100 transition-colors"
        >
          <Terminal className="h-3.5 w-3.5" />
          <span>github</span>
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>
    </motion.section>
  );
}

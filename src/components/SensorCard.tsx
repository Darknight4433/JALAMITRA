import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SensorCardProps {
  title: string;
  value: string;
  unit?: string;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'emerald' | 'amber' | 'sky' | 'rose' | 'neutral';
  statusBadge?: string;
  stale?: boolean;
  delay?: number;
}

const toneMap = {
  emerald: {
    iconWrap: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/25',
    badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    accent: 'from-emerald-500/10 to-transparent',
  },
  amber: {
    iconWrap: 'bg-amber-500/15 text-amber-400 border-amber-500/25',
    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    accent: 'from-amber-500/10 to-transparent',
  },
  sky: {
    iconWrap: 'bg-sky-500/15 text-sky-400 border-sky-500/25',
    badge: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
    accent: 'from-sky-500/10 to-transparent',
  },
  rose: {
    iconWrap: 'bg-rose-500/15 text-rose-400 border-rose-500/25',
    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
    accent: 'from-rose-500/10 to-transparent',
  },
  neutral: {
    iconWrap: 'bg-zinc-800 text-zinc-300 border-zinc-700',
    badge: 'bg-zinc-800 text-zinc-300 border-zinc-700',
    accent: 'from-zinc-700/10 to-transparent',
  },
};

export function SensorCard({
  title,
  value,
  unit,
  subtitle,
  icon: Icon,
  tone = 'emerald',
  statusBadge,
  stale = false,
  delay = 0,
}: SensorCardProps) {
  const styles = toneMap[tone];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={cn(
        'glass-panel-hover relative overflow-hidden rounded-2xl p-5',
        stale && 'opacity-80',
      )}
    >
      <div className={cn('pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b', styles.accent)} />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">{title}</p>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="font-display text-3xl font-bold tracking-tight text-zinc-50 tabular-nums">
              {value}
            </span>
            {unit && <span className="text-sm font-medium text-zinc-400">{unit}</span>}
          </div>
        </div>
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border', styles.iconWrap)}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-2 text-xs">
        <span className="truncate text-zinc-400">{subtitle || (stale ? 'Awaiting fresh reading' : 'Live telemetry')}</span>
        {statusBadge && (
          <span className={cn('shrink-0 rounded-full border px-2 py-0.5 font-medium', styles.badge)}>
            {statusBadge}
          </span>
        )}
      </div>
    </motion.div>
  );
}

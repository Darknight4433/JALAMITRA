import { cn } from '@/lib/utils';

export type StatusTone = 'online' | 'offline' | 'warning' | 'active' | 'idle';

interface StatusIndicatorProps {
  tone: StatusTone;
  label: string;
  sublabel?: string;
  pulse?: boolean;
  className?: string;
}

const toneStyles: Record<StatusTone, { dot: string; ring: string; bg: string; text: string }> = {
  online: {
    dot: 'bg-emerald-400',
    ring: 'bg-emerald-400/50',
    bg: 'bg-emerald-500/10 border-emerald-500/25',
    text: 'text-emerald-300',
  },
  active: {
    dot: 'bg-emerald-300',
    ring: 'bg-emerald-300/60',
    bg: 'bg-emerald-500/15 border-emerald-400/35',
    text: 'text-emerald-200',
  },
  warning: {
    dot: 'bg-amber-400',
    ring: 'bg-amber-400/50',
    bg: 'bg-amber-500/10 border-amber-500/25',
    text: 'text-amber-300',
  },
  offline: {
    dot: 'bg-rose-400',
    ring: 'bg-rose-400/50',
    bg: 'bg-rose-500/10 border-rose-500/25',
    text: 'text-rose-300',
  },
  idle: {
    dot: 'bg-zinc-400',
    ring: 'bg-zinc-400/30',
    bg: 'bg-zinc-800/70 border-zinc-700/70',
    text: 'text-zinc-300',
  },
};

export function StatusIndicator({ tone, label, sublabel, pulse = true, className }: StatusIndicatorProps) {
  const s = toneStyles[tone];
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium',
        s.bg,
        s.text,
        className,
      )}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        {pulse && (tone === 'online' || tone === 'active' || tone === 'warning') && (
          <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-75', s.ring)} />
        )}
        <span className={cn('relative inline-flex h-2 w-2 rounded-full', s.dot)} />
      </span>
      <span className="whitespace-nowrap">{label}</span>
      {sublabel && <span className="hidden sm:inline text-zinc-400 font-normal">• {sublabel}</span>}
    </div>
  );
}

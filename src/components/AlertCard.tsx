import { AlertOctagon, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { SystemAlert } from '@/types/firebase.types';
import { cn, formatRelativeTime } from '@/lib/utils';

interface AlertCardProps {
  alert: SystemAlert;
  onAcknowledge?: (id: string) => void;
}

const severityConfig = {
  critical: {
    icon: AlertOctagon,
    border: 'border-rose-500/35 bg-rose-500/5',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    iconColor: 'text-rose-400',
    label: 'Critical',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-500/35 bg-amber-500/5',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    iconColor: 'text-amber-400',
    label: 'Warning',
  },
  info: {
    icon: Info,
    border: 'border-emerald-500/25 bg-emerald-500/5',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
    iconColor: 'text-emerald-400',
    label: 'Info',
  },
};

export function AlertCard({ alert, onAcknowledge }: AlertCardProps) {
  const cfg = severityConfig[alert.severity];
  const Icon = cfg.icon;

  return (
    <div
      className={cn(
        'rounded-2xl border p-4 transition-all',
        cfg.border,
        alert.acknowledged && 'opacity-65',
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className={cn('mt-0.5 shrink-0', cfg.iconColor)}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-semibold text-zinc-100">{alert.title}</h4>
              <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide', cfg.badge)}>
                {cfg.label}
              </span>
              {alert.metric && (
                <span className="rounded-md bg-charcoal-800 px-2 py-0.5 font-mono text-[11px] text-zinc-200">
                  {alert.metric}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-300">{alert.message}</p>
            <p className="mt-2 text-[11px] text-zinc-500">
              Source: {alert.source} • {formatRelativeTime(alert.timestamp)}
            </p>
          </div>
        </div>

        {onAcknowledge && alert.severity !== 'info' && (
          <button
            type="button"
            disabled={alert.acknowledged}
            onClick={() => onAcknowledge(alert.id)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-charcoal-800 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-emerald-500/35 hover:text-emerald-300 disabled:cursor-default disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            {alert.acknowledged ? 'Acknowledged' : 'Acknowledge'}
          </button>
        )}
      </div>
    </div>
  );
}

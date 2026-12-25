import { useState } from 'react';
import { CheckCheck } from 'lucide-react';
import { useFarm } from '@/context/FarmContext';
import { AlertCard } from '@/components/AlertCard';
import type { AlertSeverity } from '@/types/firebase.types';
import { cn } from '@/lib/utils';

type Filter = 'all' | AlertSeverity;

export function AlertsPage() {
  const { alertState } = useFarm();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = alertState.alerts.filter((a) => (filter === 'all' ? true : a.severity === filter));
  const criticalCount = alertState.alerts.filter((a) => a.severity === 'critical').length;
  const warningCount = alertState.alerts.filter((a) => a.severity === 'warning').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'critical', 'warning', 'info'] as Filter[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                'rounded-xl border px-3 py-1.5 text-xs font-medium capitalize transition',
                filter === key
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : 'border-zinc-800 bg-charcoal-900 text-zinc-400 hover:text-zinc-100',
              )}
            >
              {key}
              {key === 'critical' && criticalCount > 0 ? ` (${criticalCount})` : ''}
              {key === 'warning' && warningCount > 0 ? ` (${warningCount})` : ''}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={alertState.acknowledgeAll}
          disabled={alertState.unacknowledgedCount === 0}
          className="btn-secondary"
        >
          <CheckCheck className="h-4 w-4" />
          Acknowledge All
        </button>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <p className="text-sm font-medium text-zinc-300">No alerts match this filter</p>
            <p className="mt-1 text-xs text-zinc-500">
              All monitored parameters are currently within normal range.
            </p>
          </div>
        ) : (
          filtered.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onAcknowledge={alertState.acknowledge}
            />
          ))
        )}
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useFarm } from '@/context/FarmContext';
import { exportToCsv, formatTimestamp } from '@/lib/utils';

export function LogsPage() {
  const { logs } = useFarm();
  const [query, setQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'dashboard' | 'esp32' | 'system'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((log) => {
      if (sourceFilter !== 'all' && log.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        log.title.toLowerCase().includes(q) ||
        log.description.toLowerCase().includes(q) ||
        log.type.toLowerCase().includes(q)
      );
    });
  }, [logs, query, sourceFilter]);

  const handleExport = () => {
    exportToCsv(
      `jalamitra-logs-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Timestamp', 'Type', 'Title', 'Description', 'Source', 'SoilMoisture(%)'],
      filtered.map((log) => [
        formatTimestamp(log.timestamp),
        log.type,
        log.title,
        log.description,
        log.source,
        log.soilMoistureAtEvent ?? '',
      ]),
    );
  };

  return (
    <div className="space-y-5">
      <div className="glass-panel flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, pump actions, settings…"
            className="w-full rounded-xl border border-zinc-800 bg-charcoal-950 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500/40 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as typeof sourceFilter)}
            className="rounded-xl border border-zinc-800 bg-charcoal-950 px-3 py-2 text-xs text-zinc-200 focus:border-emerald-500/40 focus:outline-none"
          >
            <option value="all">All Sources</option>
            <option value="dashboard">Dashboard</option>
            <option value="esp32">ESP32</option>
            <option value="system">System</option>
          </select>

          <button
            type="button"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="btn-secondary"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden rounded-2xl">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-zinc-300">No activity logs found</p>
            <p className="mt-1 text-xs text-zinc-500">
              Actions such as pump control, Water Now, emergency stops, and settings updates are logged to /farm/logs.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-charcoal-950/60 text-xs uppercase tracking-wider text-zinc-500">
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Details</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Soil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filtered.map((log) => (
                  <tr key={log.id} className="hover:bg-charcoal-850/60">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-zinc-400">
                      {formatTimestamp(log.timestamp)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-zinc-100">
                      {log.title}
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-400">{log.description}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="rounded-full border border-zinc-700 bg-charcoal-800 px-2 py-0.5 text-[11px] capitalize text-zinc-300">
                        {log.source}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-emerald-300">
                      {log.soilMoistureAtEvent !== null && log.soilMoistureAtEvent !== undefined
                        ? `${log.soilMoistureAtEvent.toFixed(1)}%`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

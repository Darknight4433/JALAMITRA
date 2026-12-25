import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFarm } from '@/context/FarmContext';
import { LiveChart } from '@/components/LiveChart';
import { cn } from '@/lib/utils';

type RangeKey = '24h' | '7d' | '30d';

const RANGE_MS: Record<RangeKey, number> = {
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

export function AnalyticsPage() {
  const { history, logs } = useFarm();
  const [range, setRange] = useState<RangeKey>('24h');

  const filteredHistory = useMemo(() => {
    const cutoff = Date.now() - RANGE_MS[range];
    return history.filter((item) => item.timestamp >= cutoff);
  }, [history, range]);

  const formatLabel = (ts: number) => {
    const d = new Date(ts);
    if (range === '24h') return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const moistureSeries = useMemo(
    () => filteredHistory.map((h) => ({ label: formatLabel(h.timestamp), value: h.soilMoisture })),
    [filteredHistory, range],
  );
  const tempSeries = useMemo(
    () => filteredHistory.map((h) => ({ label: formatLabel(h.timestamp), value: h.temperature })),
    [filteredHistory, range],
  );
  const humiditySeries = useMemo(
    () => filteredHistory.map((h) => ({ label: formatLabel(h.timestamp), value: h.humidity })),
    [filteredHistory, range],
  );

  const dailyCycles = useMemo(() => {
    const cutoff = Date.now() - RANGE_MS[range];
    const counts = new Map<string, number>();
    for (const log of logs) {
      if (log.timestamp < cutoff) continue;
      if (log.type === 'auto_start' || log.type === 'manual_start' || log.type === 'water_now') {
        const key = new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' });
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries()).map(([day, cycles]) => ({ day, cycles }));
  }, [logs, range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">Historical Trends</h2>
          <p className="text-xs text-zinc-400">
            Showing {filteredHistory.length} real timestamped Firebase record{filteredHistory.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-zinc-800 bg-charcoal-900 p-1">
          {(['24h', '7d', '30d'] as RangeKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setRange(key)}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-xs font-medium transition',
                range === key
                  ? 'bg-emerald-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-100',
              )}
            >
              {key === '24h' ? '24 Hours' : key === '7d' ? '7 Days' : '30 Days'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <LiveChart
          title="Soil Moisture History"
          subtitle="Percentage over selected range"
          data={moistureSeries}
          color="#10b981"
          unit="%"
        />
        <LiveChart
          title="Temperature History"
          subtitle="Ambient temperature (°C)"
          data={tempSeries}
          color="#f59e0b"
          unit="°C"
        />
        <LiveChart
          title="Humidity History"
          subtitle="Relative air humidity (%)"
          data={humiditySeries}
          color="#38bdf8"
          unit="%"
        />

        <div className="glass-panel rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-zinc-100">Daily Watering Cycles</h3>
            <p className="text-xs text-zinc-400">Derived from recorded irrigation start events</p>
          </div>

          {dailyCycles.length === 0 ? (
            <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-charcoal-950/50 px-4 text-center">
              <p className="text-sm font-medium text-zinc-400">No irrigation cycles logged</p>
              <p className="mt-1 max-w-xs text-xs text-zinc-500">
                Watering cycles will appear here automatically as commands are recorded in /farm/logs.
              </p>
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer>
                <BarChart data={dailyCycles} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1f2a25" vertical={false} />
                  <XAxis dataKey="day" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#111614',
                      borderColor: 'rgba(16, 185, 129, 0.25)',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="cycles" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

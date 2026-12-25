import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export interface ChartPoint {
  label: string;
  value: number | null;
}

interface LiveChartProps {
  title: string;
  subtitle?: string;
  data: ChartPoint[];
  color?: string;
  unit?: string;
  height?: number;
  emptyMessage?: string;
}

export function LiveChart({
  title,
  subtitle,
  data,
  color = '#10b981',
  unit = '',
  height = 240,
  emptyMessage = 'No timestamped Firebase history records available yet.',
}: LiveChartProps) {
  const validPoints = data.filter((p) => p.value !== null);
  const gradientId = `grad-${title.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
          {subtitle && <p className="text-xs text-zinc-400">{subtitle}</p>}
        </div>
        {unit && (
          <span className="rounded-lg bg-charcoal-800 px-2 py-1 font-mono text-[11px] text-zinc-400">
            {unit}
          </span>
        )}
      </div>

      {validPoints.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-charcoal-950/50 px-4 text-center"
          style={{ height }}
        >
          <p className="text-sm font-medium text-zinc-400">No recorded data</p>
          <p className="mt-1 max-w-xs text-xs text-zinc-500">{emptyMessage}</p>
        </div>
      ) : (
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer>
            <AreaChart data={validPoints} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.32} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f2a25" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#6b7280"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              <YAxis
                stroke="#6b7280"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                unit={unit}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#111614',
                  borderColor: 'rgba(16, 185, 129, 0.25)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#f4f4f5',
                }}
                formatter={(val: unknown) => [`${String(val)}${unit}`, title]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={color}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

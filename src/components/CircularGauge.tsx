import { motion } from 'framer-motion';

interface CircularGaugeProps {
  label: string;
  value: number | null;
  min?: number;
  max?: number;
  unit?: string;
  threshold?: number;
  color?: string;
  size?: number;
  subtitle?: string;
}

export function CircularGauge({
  label,
  value,
  min = 0,
  max = 100,
  unit = '%',
  threshold,
  color = '#10b981',
  size = 156,
  subtitle,
}: CircularGaugeProps) {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = value === null ? 0 : Math.min(max, Math.max(min, value));
  const ratio = value === null ? 0 : (clamped - min) / (max - min);
  const dashOffset = circumference * (1 - ratio);

  const isLow = threshold !== undefined && value !== null && value < threshold;
  const activeColor = value === null ? '#3f3f46' : isLow ? '#f59e0b' : color;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#1c2420"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={activeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-3xl font-bold text-zinc-50 tabular-nums">
            {value === null ? '—' : value.toFixed(value % 1 === 0 ? 0 : 1)}
            {value !== null && <span className="ml-0.5 text-sm font-medium text-zinc-400">{unit}</span>}
          </span>
          <span className="mt-0.5 text-xs font-medium text-zinc-400">{label}</span>
        </div>
      </div>
      {subtitle && <p className="mt-2.5 text-center text-xs text-zinc-400">{subtitle}</p>}
    </div>
  );
}

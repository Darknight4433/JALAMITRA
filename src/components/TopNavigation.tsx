import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useFarm } from '@/context/FarmContext';
import { StatusIndicator } from './StatusIndicator';
import { formatRelativeTime } from '@/lib/utils';

interface TopNavigationProps {
  onOpenMenu: () => void;
}

const routeMeta: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Overview Dashboard',
    subtitle: 'Real-time smart irrigation telemetry and system health',
  },
  '/sensors': {
    title: 'Live Sensor Monitoring',
    subtitle: 'Detailed probe readings, calibration bounds, and timestamps',
  },
  '/irrigation': {
    title: 'Irrigation Control',
    subtitle: 'Remote pump actuation, automation mode, and safety controls',
  },
  '/analytics': {
    title: 'Historical Analytics',
    subtitle: 'Timestamped trends and irrigation cycle comparisons',
  },
  '/alerts': {
    title: 'Alert Centre',
    subtitle: 'Live fault detection across sensors, pump, and connectivity',
  },
  '/logs': {
    title: 'System Activity Logs',
    subtitle: 'Searchable audit trail of irrigation and configuration events',
  },
  '/settings': {
    title: 'System Configuration',
    subtitle: 'Irrigation thresholds, timings, and sensor calibration',
  },
};

export function TopNavigation({ onOpenMenu }: TopNavigationProps) {
  const { pathname } = useLocation();
  const { firebase, esp32Online, sensors } = useFarm();
  const meta = routeMeta[pathname] ?? {
    title: 'JalaMitra',
    subtitle: 'Smart Agriculture Intelligence Platform',
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-emerald-500/10 bg-charcoal-950/80 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-charcoal-900 text-zinc-300 hover:border-emerald-500/30 hover:text-zinc-100 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate font-display text-base font-semibold text-zinc-50 sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-zinc-400 sm:block">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <StatusIndicator
          tone={firebase.connected ? 'online' : 'offline'}
          label={firebase.connected ? 'Firebase' : 'DB Offline'}
          className="hidden sm:inline-flex"
        />
        <StatusIndicator
          tone={esp32Online ? 'online' : 'offline'}
          label={esp32Online ? 'ESP8266 ONLINE' : 'ESP8266 OFFLINE'}
          sublabel={sensors.lastUpdated ? formatRelativeTime(sensors.lastUpdated) : undefined}
        />
      </div>
    </header>
  );
}

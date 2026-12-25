import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Droplets,
  Gauge,
  LayoutDashboard,
  ScrollText,
  Settings,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFarm } from '@/context/FarmContext';

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/sensors', label: 'Live Sensors', icon: Gauge },
  { to: '/irrigation', label: 'Irrigation', icon: Droplets },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/logs', label: 'Activity Logs', icon: ScrollText },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const { alertState, esp32Online, firebase } = useFarm();

  const content = (
    <div className="flex h-full flex-col bg-charcoal-900/95 backdrop-blur-xl border-r border-emerald-500/15">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-emerald-500/10">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-bold tracking-tight text-zinc-50 leading-none">
              JalaMitra
            </p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-widest text-emerald-400/90">
              Smart Irrigation
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-zinc-400 hover:bg-charcoal-800 hover:text-zinc-100 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const showBadge = item.to === '/alerts' && alertState.unacknowledgedCount > 0;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 shadow-sm'
                    : 'text-zinc-400 border border-transparent hover:bg-charcoal-800/80 hover:text-zinc-100',
                )
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {showBadge && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500/20 px-1.5 text-[11px] font-semibold text-rose-300">
                  {alertState.unacknowledgedCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Hardware Footer */}
      <div className="border-t border-emerald-500/10 p-4">
        <div className="rounded-xl border border-zinc-800/80 bg-charcoal-950/70 p-3">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            <span>Node Status</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">Cloud DB</span>
            <span className={firebase.connected ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
              {firebase.connected ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">ESP8266</span>
            <span className={esp32Online ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
              {esp32Online ? 'ONLINE' : 'OFFLINE'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {content}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative z-10 h-full w-64">{content}</aside>
        </div>
      )}
    </>
  );
}

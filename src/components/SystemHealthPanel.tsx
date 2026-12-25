import { Activity, Cpu, Database, Droplets, Radio, ShieldAlert } from 'lucide-react';
import { useFarm } from '@/context/FarmContext';
import { formatRelativeTime } from '@/lib/utils';

export function SystemHealthPanel() {
  const { firebase, esp32Online, isStale, sensors, status, control } = useFarm();

  const items = [
    {
      label: 'Firebase RTDB',
      value: firebase.initializing ? 'Connecting…' : firebase.connected ? 'Connected' : 'Disconnected',
      ok: firebase.connected,
      icon: Database,
    },
    {
      label: 'ESP8266 Controller',
      value: esp32Online ? 'ONLINE' : 'ESP8266 OFFLINE',
      ok: esp32Online,
      icon: Cpu,
    },
    {
      label: 'Telemetry Stream',
      value: sensors.lastUpdated ? formatRelativeTime(sensors.lastUpdated) : 'No data',
      ok: sensors.lastUpdated !== null && !isStale,
      icon: Radio,
    },
    {
      label: 'Wi-Fi Signal (RSSI)',
      value: status.wifiRssi !== null && status.wifiRssi !== undefined ? `${Math.round(status.wifiRssi)} dBm` : '—',
      ok: status.wifiRssi === null || status.wifiRssi === undefined ? esp32Online : status.wifiRssi > -80,
      icon: Radio,
    },
    {
      label: 'Pump Relay',
      value: status.pumpState ? 'Energized (ON)' : 'Standby (OFF)',
      ok: true,
      icon: Droplets,
    },
    {
      label: 'Control Mode',
      value: control.emergencyStop ? 'E-STOP LATCHED' : control.autoMode ? 'Automatic' : 'Manual',
      ok: !control.emergencyStop,
      icon: control.emergencyStop ? ShieldAlert : Activity,
    },
  ];

  return (
    <div className="glass-panel rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-100">System Health</h3>
          <p className="text-xs text-zinc-400">Live hardware & cloud status</p>
        </div>
        <Activity className="h-4 w-4 text-emerald-400" />
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-charcoal-950/60 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <Icon className={item.ok ? 'h-4 w-4 text-emerald-400' : 'h-4 w-4 text-rose-400'} />
                <span className="text-xs font-medium text-zinc-300">{item.label}</span>
              </div>
              <span
                className={
                  item.ok
                    ? 'text-xs font-semibold text-emerald-300'
                    : 'text-xs font-semibold text-rose-300'
                }
              >
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

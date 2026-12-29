import { useMemo } from 'react';
import {
  Clock,
  Cpu,
  Droplets,
  Power,
  Repeat,
  Thermometer,
  Wind,
} from 'lucide-react';
import { useFarm } from '@/context/FarmContext';
import { SensorCard } from '@/components/SensorCard';
import { CircularGauge } from '@/components/CircularGauge';
import { SystemHealthPanel } from '@/components/SystemHealthPanel';
import { LiveChart } from '@/components/LiveChart';
import { formatRelativeTime, formatTimestamp } from '@/lib/utils';

export function DashboardPage() {
  const { firebase, sensors, status, control, settings, history, isStale, esp32Online, soilDry, irrigation } = useFarm();
  const pumpIsActive = status.pumpState || control.pumpCommand;
  const controlDisabled = !firebase.connected || Boolean(irrigation.busy) || Boolean(control.emergencyStop);

  const recentMoisture = useMemo(
    () =>
      history.slice(-24).map((h) => ({
        label: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        value: h.soilMoisture,
      })),
    [history],
  );

  return (
    <div className="space-y-6">
      {/* Quick Pump Control (Front Page) */}
      <div className="glass-panel flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className={pumpIsActive ? 'flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400' : 'flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 text-zinc-400'}>
            <Power className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              Pump Quick Control{' '}
              <span className={pumpIsActive ? 'ml-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300' : 'ml-1.5 rounded-full border border-zinc-700 bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-zinc-400'}>
                {pumpIsActive ? 'ON' : 'OFF'}
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              {control.autoMode ? 'Automatic mode' : 'Manual mode'} • Simulated soil:{' '}
              {pumpIsActive ? 'MOIST' : soilDry ? 'DRY' : 'WET'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!firebase.connected || Boolean(irrigation.busy)}
            onClick={() => void irrigation.setSoilDry(!soilDry)}
            className={soilDry ? 'rounded-xl border border-amber-400/50 bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-500/30 disabled:opacity-50' : 'rounded-xl border border-sky-400/50 bg-sky-500/20 px-3.5 py-2 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/30 disabled:opacity-50'}
          >
            Soil: {soilDry ? 'DRY' : 'WET'}
          </button>
          <button
            type="button"
            disabled={controlDisabled}
            onClick={() => void irrigation.setManualPump(!pumpIsActive)}
            className={pumpIsActive ? 'btn-danger px-4 py-2 text-xs' : 'btn-primary px-4 py-2 text-xs'}
          >
            <Power className="h-4 w-4" />
            {pumpIsActive ? 'Stop Pump' : 'Start Pump'}
          </button>
        </div>
      </div>

      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SensorCard
          title="Soil Moisture"
          value={sensors.soilMoisture !== null ? sensors.soilMoisture.toFixed(1) : '—'}
          unit={sensors.soilMoisture !== null ? '%' : undefined}
          icon={Droplets}
          tone={
            sensors.soilMoisture === null
              ? 'neutral'
              : sensors.soilMoisture < settings.drynessThreshold
                ? 'amber'
                : 'emerald'
          }
          statusBadge={
            sensors.soilMoisture === null
              ? 'No data'
              : sensors.soilMoisture < settings.drynessThreshold
                ? 'Dry'
                : 'Optimal'
          }
          subtitle={`Threshold: ${settings.drynessThreshold}%`}
          stale={isStale}
          delay={0}
        />
        <SensorCard
          title="Temperature"
          value={sensors.temperature !== null ? sensors.temperature.toFixed(1) : '—'}
          unit={sensors.temperature !== null ? '°C' : undefined}
          icon={Thermometer}
          tone={
            sensors.temperature !== null && sensors.temperature >= (settings.highTempThreshold ?? 38)
              ? 'rose'
              : 'amber'
          }
          subtitle="Ambient air sensor"
          stale={isStale}
          delay={0.05}
        />
        <SensorCard
          title="Humidity"
          value={sensors.humidity !== null ? sensors.humidity.toFixed(1) : '—'}
          unit={sensors.humidity !== null ? '%' : undefined}
          icon={Wind}
          tone="sky"
          subtitle="Relative air humidity"
          stale={isStale}
          delay={0.1}
        />
        <SensorCard
          title="Raw Soil ADC"
          value={sensors.soilRaw !== null ? Math.round(sensors.soilRaw).toString() : '—'}
          unit={sensors.soilRaw !== null ? 'raw' : undefined}
          icon={Cpu}
          tone="neutral"
          subtitle={`Dry ${settings.dryCalibration} • Wet ${settings.wetCalibration}`}
          stale={isStale}
          delay={0.15}
        />
      </div>

      {/* Gauges + System Health */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-panel rounded-2xl p-6 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-zinc-100">Live Telemetry Gauges</h2>
              <p className="text-xs text-zinc-400">
                {sensors.lastUpdated
                  ? `Last updated ${formatRelativeTime(sensors.lastUpdated)}`
                  : 'Waiting for ESP32 node to publish readings to /farm/sensors'}
              </p>
            </div>
            <span
              className={
                esp32Online
                  ? 'rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300'
                  : 'rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-300'
              }
            >
              {esp32Online ? 'Streaming Live' : 'ESP8266 OFFLINE'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            <CircularGauge
              label="Soil Moisture"
              value={sensors.soilMoisture}
              min={0}
              max={100}
              unit="%"
              threshold={settings.drynessThreshold}
              color="#10b981"
              subtitle={`Auto trigger < ${settings.drynessThreshold}%`}
            />
            <CircularGauge
              label="Temperature"
              value={sensors.temperature}
              min={0}
              max={55}
              unit="°C"
              color="#f59e0b"
              subtitle="Ambient climate"
            />
            <CircularGauge
              label="Humidity"
              value={sensors.humidity}
              min={0}
              max={100}
              unit="%"
              color="#38bdf8"
              subtitle="Relative moisture"
            />
          </div>

          {/* Operational summary strip */}
          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-zinc-800/80 pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl bg-charcoal-950/60 px-3.5 py-3">
              <Power className={status.pumpState ? 'h-4 w-4 text-emerald-400' : 'h-4 w-4 text-zinc-500'} />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">Pump / Mode</p>
                <p className="text-xs font-semibold text-zinc-200">
                  {status.pumpState ? 'ON' : 'OFF'} • {control.autoMode ? 'Auto' : 'Manual'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-charcoal-950/60 px-3.5 py-3">
              <Clock className="h-4 w-4 text-emerald-400" />
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">Last Watered</p>
                <p className="truncate text-xs font-semibold text-zinc-200">
                  {status.lastWatered ? formatTimestamp(status.lastWatered) : 'Never recorded'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-charcoal-950/60 px-3.5 py-3">
              <Repeat className="h-4 w-4 text-emerald-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">Total Cycles</p>
                <p className="text-xs font-semibold text-zinc-200 tabular-nums">
                  {status.wateringCount}
                </p>
              </div>
            </div>
          </div>
        </div>

        <SystemHealthPanel />
      </div>

      {/* Live Soil Trend */}
      <LiveChart
        title="Soil Moisture Trend"
        subtitle="Recent timestamped readings from /farm/history"
        data={recentMoisture}
        color="#10b981"
        unit="%"
        height={240}
      />
    </div>
  );
}

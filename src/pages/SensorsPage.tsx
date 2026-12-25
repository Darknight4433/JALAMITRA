import { Activity, Cpu, Droplets, Thermometer, Wind } from 'lucide-react';
import { useFarm } from '@/context/FarmContext';
import { SensorCard } from '@/components/SensorCard';
import { formatRelativeTime, formatTimestamp } from '@/lib/utils';

export function SensorsPage() {
  const { sensors, settings, isStale, loading, error } = useFarm();

  const adcPercent =
    sensors.soilRaw !== null && settings.dryCalibration !== settings.wetCalibration
      ? Math.max(
          0,
          Math.min(
            100,
            ((settings.dryCalibration - sensors.soilRaw) /
              (settings.dryCalibration - settings.wetCalibration)) *
              100,
          ),
        )
      : null;

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          Firebase read error: {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-panel h-36 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SensorCard
            title="Soil Moisture"
            value={sensors.soilMoisture !== null ? sensors.soilMoisture.toFixed(1) : '—'}
            unit="%"
            icon={Droplets}
            tone="emerald"
            stale={isStale}
            subtitle={sensors.lastUpdated ? formatRelativeTime(sensors.lastUpdated) : 'No timestamp'}
          />
          <SensorCard
            title="Soil Raw (ADC)"
            value={sensors.soilRaw !== null ? Math.round(sensors.soilRaw).toString() : '—'}
            unit="raw"
            icon={Cpu}
            tone="neutral"
            stale={isStale}
            subtitle="12-bit ESP32 ADC (0–4095)"
          />
          <SensorCard
            title="Temperature"
            value={sensors.temperature !== null ? sensors.temperature.toFixed(1) : '—'}
            unit="°C"
            icon={Thermometer}
            tone="amber"
            stale={isStale}
            subtitle="Valid range: -40°C to 85°C"
          />
          <SensorCard
            title="Humidity"
            value={sensors.humidity !== null ? sensors.humidity.toFixed(1) : '—'}
            unit="%"
            icon={Wind}
            tone="sky"
            stale={isStale}
            subtitle="Valid range: 0% to 100%"
          />
        </div>
      )}

      <div className="glass-panel rounded-2xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4 text-emerald-400" />
          <h2 className="text-base font-semibold text-zinc-100">Sensor Diagnostics & Calibration</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-500">
                <th className="py-3 pr-4">Parameter</th>
                <th className="py-3 pr-4">Firebase Path</th>
                <th className="py-3 pr-4">Live Value</th>
                <th className="py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              <tr>
                <td className="py-3 pr-4 font-medium text-zinc-200">Soil Moisture</td>
                <td className="py-3 pr-4 font-mono text-xs text-zinc-400">/farm/sensors/soilMoisture</td>
                <td className="py-3 pr-4 font-mono text-zinc-100">
                  {sensors.soilMoisture !== null ? `${sensors.soilMoisture.toFixed(1)}%` : '—'}
                </td>
                <td className="py-3 text-xs text-zinc-400">
                  {sensors.soilMoisture === null ? 'Missing' : isStale ? 'Stale' : 'Valid'}
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-zinc-200">Raw ADC Reading</td>
                <td className="py-3 pr-4 font-mono text-xs text-zinc-400">/farm/sensors/soilRaw</td>
                <td className="py-3 pr-4 font-mono text-zinc-100">
                  {sensors.soilRaw !== null ? Math.round(sensors.soilRaw) : '—'}
                </td>
                <td className="py-3 text-xs text-zinc-400">
                  {adcPercent !== null ? `≈ ${adcPercent.toFixed(0)}% calibrated` : 'Awaiting reading'}
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-zinc-200">Temperature</td>
                <td className="py-3 pr-4 font-mono text-xs text-zinc-400">/farm/sensors/temperature</td>
                <td className="py-3 pr-4 font-mono text-zinc-100">
                  {sensors.temperature !== null ? `${sensors.temperature.toFixed(1)}°C` : '—'}
                </td>
                <td className="py-3 text-xs text-zinc-400">
                  {sensors.temperature === null ? 'Missing' : isStale ? 'Stale' : 'Valid'}
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-zinc-200">Humidity</td>
                <td className="py-3 pr-4 font-mono text-xs text-zinc-400">/farm/sensors/humidity</td>
                <td className="py-3 pr-4 font-mono text-zinc-100">
                  {sensors.humidity !== null ? `${sensors.humidity.toFixed(1)}%` : '—'}
                </td>
                <td className="py-3 text-xs text-zinc-400">
                  {sensors.humidity === null ? 'Missing' : isStale ? 'Stale' : 'Valid'}
                </td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-zinc-200">Last Updated</td>
                <td className="py-3 pr-4 font-mono text-xs text-zinc-400">/farm/sensors/lastUpdated</td>
                <td className="py-3 pr-4 font-mono text-xs text-zinc-100">
                  {sensors.lastUpdated ? formatTimestamp(sensors.lastUpdated) : '—'}
                </td>
                <td className="py-3 text-xs text-zinc-400">
                  {isStale ? 'Older than threshold' : 'Fresh'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

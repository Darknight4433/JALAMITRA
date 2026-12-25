import { useEffect, useState } from 'react';
import { Save, SlidersHorizontal } from 'lucide-react';
import { useFarm } from '@/context/FarmContext';
import { IrrigationController } from '@/components/IrrigationController';
import { formatDuration } from '@/lib/utils';

export function IrrigationPage() {
  const { settings, status, irrigation, firebase } = useFarm();
  const [drynessThreshold, setDrynessThreshold] = useState(settings.drynessThreshold);
  const [pumpDuration, setPumpDuration] = useState(settings.pumpDuration);
  const [waitDuration, setWaitDuration] = useState(settings.waitDuration);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setDrynessThreshold(settings.drynessThreshold);
    setPumpDuration(settings.pumpDuration);
    setWaitDuration(settings.waitDuration);
  }, [settings.drynessThreshold, settings.pumpDuration, settings.waitDuration]);

  const handleSave = async () => {
    const ok = await irrigation.saveSettings({
      drynessThreshold,
      pumpDuration,
      waitDuration,
    });
    if (ok) {
      setSavedMsg('Irrigation parameters saved to Firebase.');
      window.setTimeout(() => setSavedMsg(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <IrrigationController />

      <div className="glass-panel rounded-2xl p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-emerald-400" />
            <div>
              <h2 className="text-base font-semibold text-zinc-100">Automation Parameters</h2>
              <p className="text-xs text-zinc-400">Synced directly to <code className="font-mono">/farm/settings</code></p>
            </div>
          </div>
          <span className="text-xs text-zinc-400">
            Total cycles completed:{' '}
            <strong className="font-mono text-emerald-300">{status.wateringCount}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="dryness" className="font-medium text-zinc-300">
                Dryness Threshold
              </label>
              <span className="font-mono text-emerald-300">{drynessThreshold}%</span>
            </div>
            <input
              id="dryness"
              type="range"
              min={5}
              max={90}
              value={drynessThreshold}
              onChange={(e) => setDrynessThreshold(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <p className="text-[11px] text-zinc-500">Pump triggers when soil falls below this level.</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="pumpDur" className="font-medium text-zinc-300">
                Pump Duration
              </label>
              <span className="font-mono text-emerald-300">{formatDuration(pumpDuration)}</span>
            </div>
            <input
              id="pumpDur"
              type="range"
              min={5}
              max={180}
              step={5}
              value={pumpDuration}
              onChange={(e) => setPumpDuration(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <p className="text-[11px] text-zinc-500">Duration per automated or Water Now cycle.</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="waitDur" className="font-medium text-zinc-300">
                Waiting Interval
              </label>
              <span className="font-mono text-emerald-300">{formatDuration(waitDuration)}</span>
            </div>
            <input
              id="waitDur"
              type="range"
              min={30}
              max={3600}
              step={30}
              value={waitDuration}
              onChange={(e) => setWaitDuration(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <p className="text-[11px] text-zinc-500">Cooldown allowing water absorption before re-checking.</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-5">
          <div className="text-xs text-emerald-400">{savedMsg || ''}</div>
          <button
            type="button"
            disabled={!firebase.connected || irrigation.busy === 'settings'}
            onClick={() => void handleSave()}
            className="btn-primary"
          >
            <Save className="h-4 w-4" />
            {irrigation.busy === 'settings' ? 'Saving…' : 'Save Parameters'}
          </button>
        </div>
      </div>
    </div>
  );
}

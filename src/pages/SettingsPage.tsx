import { useEffect, useState, type FormEvent } from 'react';
import { Database, Save } from 'lucide-react';
import { useFarm } from '@/context/FarmContext';
import { firebaseProjectInfo } from '@/lib/firebase';
import type { SystemSettings } from '@/types/firebase.types';

export function SettingsPage() {
  const { settings, irrigation, firebase } = useFarm();
  const [form, setForm] = useState<SystemSettings>(settings);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateField = (key: keyof SystemSettings, value: number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await irrigation.saveSettings(form);
    if (ok) {
      setSaved('All settings synchronized to Firebase.');
      window.setTimeout(() => setSaved(null), 3000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <form onSubmit={(e) => void handleSubmit(e)} className="glass-panel rounded-2xl p-6 space-y-6">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">Irrigation & Calibration Settings</h2>
          <p className="text-xs text-zinc-400">
            Changes write directly to <code className="font-mono">/farm/settings</code> in Firebase Realtime Database.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Dryness Threshold (%)</span>
            <input
              type="number"
              min={5}
              max={95}
              value={form.drynessThreshold}
              onChange={(e) => updateField('drynessThreshold', Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-800 bg-charcoal-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-emerald-500/40 focus:outline-none"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Pump Duration (seconds)</span>
            <input
              type="number"
              min={5}
              max={600}
              value={form.pumpDuration}
              onChange={(e) => updateField('pumpDuration', Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-800 bg-charcoal-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-emerald-500/40 focus:outline-none"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Waiting Interval (seconds)</span>
            <input
              type="number"
              min={30}
              max={7200}
              value={form.waitDuration}
              onChange={(e) => updateField('waitDuration', Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-800 bg-charcoal-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-emerald-500/40 focus:outline-none"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">High Temperature Alert (°C)</span>
            <input
              type="number"
              min={20}
              max={65}
              value={form.highTempThreshold ?? 38}
              onChange={(e) => updateField('highTempThreshold', Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-800 bg-charcoal-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-emerald-500/40 focus:outline-none"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Dry Sensor Calibration (ADC)</span>
            <input
              type="number"
              min={0}
              max={4095}
              value={form.dryCalibration}
              onChange={(e) => updateField('dryCalibration', Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-800 bg-charcoal-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-emerald-500/40 focus:outline-none"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-zinc-300">Wet Sensor Calibration (ADC)</span>
            <input
              type="number"
              min={0}
              max={4095}
              value={form.wetCalibration}
              onChange={(e) => updateField('wetCalibration', Number(e.target.value))}
              className="w-full rounded-xl border border-zinc-800 bg-charcoal-950 px-3.5 py-2.5 text-sm text-zinc-100 focus:border-emerald-500/40 focus:outline-none"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-5">
          <span className="text-xs text-emerald-400">{saved || irrigation.actionError || ''}</span>
          <button
            type="submit"
            disabled={!firebase.connected || irrigation.busy === 'settings'}
            className="btn-primary"
          >
            <Save className="h-4 w-4" />
            {irrigation.busy === 'settings' ? 'Saving…' : 'Save Settings'}
          </button>
        </div>
      </form>

      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center gap-2.5 text-zinc-100">
          <Database className="h-4 w-4 text-emerald-400" />
          <h3 className="text-sm font-semibold">Firebase Connection Info</h3>
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div className="rounded-xl border border-zinc-800/80 bg-charcoal-950/60 p-3">
            <dt className="text-zinc-500">Project ID</dt>
            <dd className="mt-1 font-mono text-zinc-200">{firebaseProjectInfo.projectId}</dd>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-charcoal-950/60 p-3">
            <dt className="text-zinc-500">Database URL</dt>
            <dd className="mt-1 truncate font-mono text-zinc-200">{firebaseProjectInfo.databaseURL}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

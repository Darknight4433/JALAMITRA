import { useState } from 'react';
import {
  Droplets,
  Power,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Waves,
} from 'lucide-react';
import { useFarm } from '@/context/FarmContext';
import { ConfirmationDialog } from './ConfirmationDialog';
import { cn, formatDuration } from '@/lib/utils';

export function IrrigationController() {
  const { firebase, status, control, settings, irrigation, soilDry } = useFarm();
  const [confirmPumpOpen, setConfirmPumpOpen] = useState(false);
  const [confirmEStopOpen, setConfirmEStopOpen] = useState(false);

  const disabled = !firebase.connected || Boolean(irrigation.busy);
  const emergencyActive = Boolean(control.emergencyStop);

  const handleToggleAuto = () => {
    void irrigation.setAutoMode(!control.autoMode);
  };

  const handlePumpButton = () => {
    if (status.pumpState || control.pumpCommand) {
      void irrigation.setManualPump(false);
    } else {
      setConfirmPumpOpen(true);
    }
  };

  const handleConfirmPumpStart = async () => {
    await irrigation.setManualPump(true);
    setConfirmPumpOpen(false);
  };

  const handleConfirmEmergencyStop = async () => {
    await irrigation.triggerEmergencyStop();
    setConfirmEStopOpen(false);
  };

  return (
    <div className="space-y-4">
      {emergencyActive && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <h4 className="text-sm font-semibold text-rose-200">Emergency Stop Engaged</h4>
              <p className="text-xs text-rose-300/85">
                All pump commands are cleared and automatic irrigation is locked out until cleared.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={() => void irrigation.clearEmergencyStop()}
            className="btn-secondary shrink-0 border-rose-500/35 text-rose-100 hover:bg-rose-500/20"
          >
            <ShieldCheck className="h-4 w-4" />
            Clear Safety Latch
          </button>
        </div>
      )}

      {irrigation.actionError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
          {irrigation.actionError}
        </div>
      )}

      {/* Command Acknowledgement Status */}
      {control.commandStatus && control.commandStatus !== 'idle' && (
        <div className="glass-panel flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs">
          <span className="text-zinc-400">
            Last Command:{' '}
            <code className="font-mono text-zinc-200">{control.lastCommand || 'command'}</code>
            {control.commandMessage ? ` — ${control.commandMessage}` : ''}
          </span>
          <span
            className={cn(
              'rounded-full border px-2.5 py-0.5 font-semibold capitalize',
              control.commandStatus === 'pending' && 'border-amber-500/35 bg-amber-500/15 text-amber-300',
              control.commandStatus === 'executed' && 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300',
              control.commandStatus === 'failed' && 'border-rose-500/35 bg-rose-500/35 bg-rose-500/15 text-rose-300',
            )}
          >
            {control.commandStatus}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Auto Mode Toggle */}
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Automatic Irrigation</h3>
              <p className="mt-1 text-xs text-zinc-400">
                Waters automatically when soil moisture drops below{' '}
                <span className="font-mono text-emerald-300">{settings.drynessThreshold}%</span>.
              </p>
            </div>
            <Sparkles className={cn('h-5 w-5', control.autoMode ? 'text-emerald-400' : 'text-zinc-500')} />
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-300">
              {control.autoMode ? 'Auto mode active' : 'Manual override active'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={control.autoMode}
              disabled={disabled || emergencyActive}
              onClick={handleToggleAuto}
              className={cn(
                'relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                control.autoMode
                  ? 'border-emerald-400/50 bg-emerald-600'
                  : 'border-zinc-700 bg-charcoal-800',
              )}
            >
              <span
                className={cn(
                  'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform mt-0.5',
                  control.autoMode ? 'translate-x-6' : 'translate-x-1',
                )}
              />
            </button>
          </div>
        </div>

        {/* Manual Pump Control */}
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">Manual Pump Control</h3>
              <p className="mt-1 text-xs text-zinc-400">
                Starting manually disables auto mode to prevent conflicting commands.
              </p>
            </div>
            <Power className={cn('h-5 w-5', status.pumpState ? 'text-emerald-400' : 'text-zinc-500')} />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={disabled || emergencyActive}
              onClick={handlePumpButton}
              className={cn(
                'flex-1 min-w-[140px]',
                status.pumpState || control.pumpCommand ? 'btn-danger' : 'btn-primary',
              )}
            >
              <Power className="h-4 w-4" />
              {status.pumpState || control.pumpCommand ? 'Stop Pump' : 'Start Pump'}
            </button>
            <button
              type="button"
              disabled={disabled || emergencyActive || control.waterNow}
              onClick={() => void irrigation.triggerWaterNow(settings.pumpDuration)}
              className="btn-secondary flex-1 min-w-[140px]"
            >
              <Waves className="h-4 w-4 text-emerald-400" />
              {control.waterNow ? 'Queued…' : `Water Now (${formatDuration(settings.pumpDuration)})`}
            </button>
          </div>
        </div>
        {/* Simulated Soil Condition */}
        <div className="glass-panel rounded-2xl p-5 md:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                  soilDry ? 'bg-amber-500/15 text-amber-400' : 'bg-sky-500/15 text-sky-400',
                )}
              >
                <Droplets className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-100">
                  Simulated Soil Condition{' '}
                  <span
                    className={cn(
                      'ml-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                      soilDry
                        ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                        : 'border-sky-500/35 bg-sky-500/15 text-sky-300',
                    )}
                  >
                    {soilDry ? 'DRY' : 'WET'}
                  </span>
                </h3>
                <p className="mt-1 text-xs text-zinc-400">
                  Writes <code className="font-mono text-zinc-300">soilDry: {soilDry ? 'true' : 'false'}</code>{' '}
                  to <code className="font-mono text-zinc-300">/farm/command</code>.{' '}
                  {soilDry
                    ? 'Pump turns ON in automatic mode.'
                    : 'Pump stays OFF in automatic mode.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={disabled || !soilDry}
                onClick={() => void irrigation.setSoilDry(false)}
                className={cn(
                  'rounded-xl border px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-50',
                  !soilDry
                    ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                    : 'border-zinc-700 bg-charcoal-800 text-zinc-300 hover:bg-zinc-700/60',
                )}
              >
                WET (false)
              </button>
              <button
                type="button"
                disabled={disabled || soilDry}
                onClick={() => void irrigation.setSoilDry(true)}
                className={cn(
                  'rounded-xl border px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-50',
                  soilDry
                    ? 'border-amber-400/50 bg-amber-500/20 text-amber-200'
                    : 'border-zinc-700 bg-charcoal-800 text-zinc-300 hover:bg-zinc-700/60',
                )}
              >
                DRY (true)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Stop Bar */}
      <div className="glass-panel flex flex-col gap-3 rounded-2xl border-rose-500/20 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">Safety Emergency Stop</h3>
            <p className="text-xs text-zinc-400">
              Immediately clears <code className="font-mono text-zinc-300">pumpCommand</code>,{' '}
              <code className="font-mono text-zinc-300">waterNow</code>, and{' '}
              <code className="font-mono text-zinc-300">autoMode</code> in Firebase.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={Boolean(irrigation.busy)}
          onClick={() => setConfirmEStopOpen(true)}
          className="btn-danger shrink-0"
        >
          <ShieldAlert className="h-4 w-4" />
          Emergency Stop
        </button>
      </div>

      <ConfirmationDialog
        open={confirmPumpOpen}
        title="Confirm Manual Pump Activation"
        description="Turning on the irrigation pump manually will pause automatic mode and energize the ESP32 relay. Verify the water tank and irrigation lines are ready."
        confirmLabel="Activate Pump"
        loading={irrigation.busy === 'manualPump'}
        onConfirm={() => void handleConfirmPumpStart()}
        onCancel={() => setConfirmPumpOpen(false)}
      />

      <ConfirmationDialog
        open={confirmEStopOpen}
        title="Trigger Emergency Stop?"
        description="This immediately clears all active irrigation commands, disables automatic mode, and latches the safety stop state in Firebase."
        confirmLabel="Engage Emergency Stop"
        variant="danger"
        loading={irrigation.busy === 'emergencyStop'}
        onConfirm={() => void handleConfirmEmergencyStop()}
        onCancel={() => setConfirmEStopOpen(false)}
      />
    </div>
  );
}

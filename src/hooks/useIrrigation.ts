import { useCallback, useState } from 'react';
import { push, ref, set, update } from 'firebase/database';
import { database } from '@/lib/firebase';
import {
  FIREBASE_PATHS,
  type IrrigationEvent,
  type SystemSettings,
} from '@/types/firebase.types';

interface UseIrrigationOptions {
  currentSoilMoisture: number | null;
  connected: boolean;
  soilDry?: boolean;
}

export function useIrrigation({ currentSoilMoisture, connected, soilDry = false }: UseIrrigationOptions) {
  const [busy, setBusy] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const appendLog = useCallback(
    async (event: Omit<IrrigationEvent, 'id' | 'timestamp'>) => {
      const logRef = push(ref(database, FIREBASE_PATHS.logs));
      await set(logRef, {
        ...event,
        timestamp: Date.now(),
        soilMoistureAtEvent: currentSoilMoisture,
      });
    },
    [currentSoilMoisture],
  );

  const guardConnected = useCallback((): boolean => {
    if (!connected) {
      setActionError('Cannot send command while disconnected from Firebase.');
      return false;
    }
    return true;
  }, [connected]);

  const setAutoMode = useCallback(
    async (enabled: boolean) => {
      if (!guardConnected()) return false;
      setBusy('autoMode');
      setActionError(null);
      try {
        await update(ref(database, FIREBASE_PATHS.control), {
          autoMode: enabled,
          emergencyStop: false,
          ...(enabled ? { pumpCommand: false } : {}),
          commandUpdatedAt: Date.now(),
          commandStatus: 'pending',
          lastCommand: enabled ? 'auto_on' : 'auto_off',
        });
        await update(ref(database, 'farm/command'), {
          auto: enabled,
          manualPump: enabled ? false : false,
          emergencyStop: false,
          soilDry,
        });
        await appendLog({
          type: 'settings_change',
          title: enabled ? 'Automatic Mode Enabled' : 'Manual Mode Enabled',
          description: enabled
            ? 'ESP32 will regulate irrigation using the configured dryness threshold.'
            : 'Automatic irrigation paused. Manual pump control is now active.',
          source: 'dashboard',
        });
        return true;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to update mode');
        return false;
      } finally {
        setBusy(null);
      }
    },
    [appendLog, guardConnected],
  );

  const setManualPump = useCallback(
    async (turnOn: boolean) => {
      if (!guardConnected()) return false;
      setBusy('manualPump');
      setActionError(null);
      try {
        // When manually controlling the pump, disable autoMode to prevent command conflicts
        await update(ref(database, FIREBASE_PATHS.control), {
          autoMode: false,
          pumpCommand: turnOn,
          waterNow: false,
          emergencyStop: false,
          commandUpdatedAt: Date.now(),
          commandStatus: 'pending',
          lastCommand: turnOn ? 'pump_on' : 'pump_off',
        });
        await update(ref(database, 'farm/command'), {
          auto: false,
          manualPump: turnOn,
          waterNow: false,
          emergencyStop: false,
          soilDry,
        });
        await appendLog({
          type: turnOn ? 'manual_start' : 'manual_stop',
          title: turnOn ? 'Manual Pump Activated' : 'Manual Pump Stopped',
          description: turnOn
            ? 'Pump start command sent from dashboard (auto mode disabled to avoid conflict).'
            : 'Pump stop command sent from dashboard.',
          source: 'dashboard',
        });
        return true;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to command pump');
        return false;
      } finally {
        setBusy(null);
      }
    },
    [appendLog, guardConnected],
  );

  const triggerWaterNow = useCallback(
    async (durationSeconds: number) => {
      if (!guardConnected()) return false;
      setBusy('waterNow');
      setActionError(null);
      try {
        await update(ref(database, FIREBASE_PATHS.control), {
          waterNow: true,
          pumpCommand: false,
          emergencyStop: false,
          commandUpdatedAt: Date.now(),
          commandStatus: 'pending',
          lastCommand: 'water_now',
        });
        await update(ref(database, 'farm/command'), {
          waterNow: true,
          manualPump: false,
          emergencyStop: false,
          pumpSeconds: durationSeconds,
          soilDry,
        });
        await appendLog({
          type: 'water_now',
          title: 'Water Now Triggered',
          description: `One-shot irrigation cycle requested for ${durationSeconds}s.`,
          source: 'dashboard',
          durationSeconds,
        });
        return true;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to trigger watering');
        return false;
      } finally {
        setBusy(null);
      }
    },
    [appendLog, guardConnected],
  );

  const triggerEmergencyStop = useCallback(async () => {
    setBusy('emergencyStop');
    setActionError(null);
    try {
      // Force-clear all actuation flags immediately
      await update(ref(database, FIREBASE_PATHS.control), {
        pumpCommand: false,
        waterNow: false,
        autoMode: false,
        emergencyStop: true,
        commandUpdatedAt: Date.now(),
        commandStatus: 'pending',
        lastCommand: 'emergency_stop',
      });
      await update(ref(database, 'farm/command'), {
        auto: false,
        manualPump: false,
        waterNow: false,
        emergencyStop: true,
        soilDry,
      });
      await update(ref(database, FIREBASE_PATHS.status), {
        pumpState: false,
        autoMode: false,
      });
      await appendLog({
        type: 'emergency_stop',
        title: 'EMERGENCY STOP ACTIVATED',
        description: 'All pump commands cleared, auto mode disabled, and safety latch engaged.',
        source: 'dashboard',
      });
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Emergency stop failed to sync');
      return false;
    } finally {
      setBusy(null);
    }
  }, [appendLog]);

  const clearEmergencyStop = useCallback(async () => {
    if (!guardConnected()) return false;
    setBusy('clearEmergency');
    setActionError(null);
    try {
      await update(ref(database, FIREBASE_PATHS.control), {
        emergencyStop: false,
        commandUpdatedAt: Date.now(),
        commandStatus: 'pending',
        lastCommand: 'clear_emergency_stop',
      });
      await update(ref(database, 'farm/command'), {
        auto: false,
        manualPump: false,
        emergencyStop: false,
        soilDry,
      });
      await appendLog({
        type: 'info',
        title: 'Emergency Stop Cleared',
        description: 'System safety latch cleared. Normal control restored.',
        source: 'dashboard',
      });
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to clear emergency stop');
      return false;
    } finally {
      setBusy(null);
    }
  }, [appendLog, guardConnected]);

  const saveSettings = useCallback(
    async (next: Partial<SystemSettings>) => {
      if (!guardConnected()) return false;
      setBusy('settings');
      setActionError(null);
      try {
        await update(ref(database, FIREBASE_PATHS.settings), next);
        const commandPatch: Record<string, number> = {};
        if (next.pumpDuration !== undefined) commandPatch.pumpSeconds = next.pumpDuration;
        if (next.waitDuration !== undefined) commandPatch.soakSeconds = next.waitDuration;
        if (Object.keys(commandPatch).length > 0) {
          await update(ref(database, 'farm/command'), commandPatch);
        }
        await appendLog({
          type: 'settings_change',
          title: 'Configuration Updated',
          description: `Updated parameters: ${Object.entries(next)
            .map(([k, v]) => `${k}=${v}`)
            .join(', ')}`,
          source: 'dashboard',
        });
        return true;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to save settings');
        return false;
      } finally {
        setBusy(null);
      }
    },
    [appendLog, guardConnected],
  );

  const setSoilDry = useCallback(
    async (isDry: boolean) => {
      if (!guardConnected()) return false;
      setBusy('soilDry');
      setActionError(null);
      try {
        await update(ref(database, 'farm/command'), {
          soilDry: isDry,
        });
        await appendLog({
          type: 'settings_change',
          title: isDry ? 'Simulated Soil: DRY' : 'Simulated Soil: WET',
          description: isDry
            ? 'Set /farm/command/soilDry = true (pump runs in automatic mode).'
            : 'Set /farm/command/soilDry = false (pump stops in automatic mode).',
          source: 'dashboard',
        });
        return true;
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Failed to update soil condition');
        return false;
      } finally {
        setBusy(null);
      }
    },
    [appendLog, guardConnected],
  );

  return {
    busy,
    actionError,
    setActionError,
    setAutoMode,
    setManualPump,
    setSoilDry,
    triggerWaterNow,
    triggerEmergencyStop,
    clearEmergencyStop,
    saveSettings,
    appendLog,
  };
}

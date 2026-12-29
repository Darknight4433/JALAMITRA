import { useEffect, useMemo, useState } from 'react';
import { onValue, query, ref, limitToLast } from 'firebase/database';
import { database } from '@/lib/firebase';
import {
  DEFAULT_SETTINGS,
  FIREBASE_PATHS,
  type HistoryRecord,
  type IrrigationEvent,
  type SensorData,
  type SystemSettings,
  type SystemStatus,
  type ControlState,
} from '@/types/firebase.types';
import { isTimestampStale, isValidNumber, normalizeTimestampMs } from '@/lib/utils';

interface SensorHookState {
  sensors: SensorData;
  status: SystemStatus;
  control: ControlState;
  settings: SystemSettings;
  history: HistoryRecord[];
  logs: IrrigationEvent[];
  loading: boolean;
  error: string | null;
  hasSensorData: boolean;
  isStale: boolean;
  esp32Online: boolean;
  soilDry: boolean;
}

const EMPTY_SENSORS: SensorData = {
  soilMoisture: null,
  soilRaw: null,
  temperature: null,
  humidity: null,
  lastUpdated: null,
};

const EMPTY_STATUS: SystemStatus = {
  online: false,
  pumpState: false,
  autoMode: false,
  lastWatered: null,
  wateringCount: 0,
  pumpStartedAt: null,
};

const EMPTY_CONTROL: ControlState = {
  pumpCommand: false,
  autoMode: false,
  waterNow: false,
  emergencyStop: false,
};

function sanitizeNumber(value: unknown, min: number, max: number): number | null {
  if (!isValidNumber(value)) return null;
  if (value < min || value > max) return null;
  return value;
}

function parseTimestamp(value: unknown): number | null {
  if (!isValidNumber(value) || value <= 0) return null;
  return normalizeTimestampMs(value);
}

export function useSensorData(): SensorHookState {
  const [sensors, setSensors] = useState<SensorData>(EMPTY_SENSORS);
  const [status, setStatus] = useState<SystemStatus>(EMPTY_STATUS);
  const [statusSoilRaw, setStatusSoilRaw] = useState<number | null>(null);
  const [statusTemp, setStatusTemp] = useState<number | null>(null);
  const [statusHumidity, setStatusHumidity] = useState<number | null>(null);
  const [soilDry, setSoilDry] = useState<boolean>(false);
  const [control, setControl] = useState<ControlState>(EMPTY_CONTROL);
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [logs, setLogs] = useState<IrrigationEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  // Tick every 15s to accurately re-evaluate staleness
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let resolvedCount = 0;
    const markResolved = () => {
      resolvedCount += 1;
      if (resolvedCount >= 4) setLoading(false);
    };

    const handleError = (err: Error) => {
      setError(err.message || 'Firebase read error');
      setLoading(false);
    };

    const unsubSensors = onValue(
      ref(database, FIREBASE_PATHS.sensors),
      (snapshot) => {
        const val = snapshot.val() as Record<string, unknown> | null;
        if (!val) {
          setSensors(EMPTY_SENSORS);
        } else {
          setSensors({
            soilMoisture: sanitizeNumber(val.soilMoisture, 0, 100),
            soilRaw: sanitizeNumber(val.soilRaw, 0, 4095),
            temperature: sanitizeNumber(val.temperature, -40, 85),
            humidity: sanitizeNumber(val.humidity, 0, 100),
            lastUpdated: parseTimestamp(val.lastUpdated),
          });
        }
        setError(null);
        markResolved();
      },
      handleError,
    );

    const unsubStatus = onValue(
      ref(database, FIREBASE_PATHS.status),
      (snapshot) => {
        const val = snapshot.val() as Record<string, unknown> | null;
        if (!val) {
          setStatus(EMPTY_STATUS);
          setStatusSoilRaw(null);
          setStatusTemp(null);
          setStatusHumidity(null);
        } else {
          const rawSoil = sanitizeNumber(val.soil, 0, 4095);
          const heartbeat = parseTimestamp(val.heartbeat ?? val.lastSeen);
          setStatusSoilRaw(rawSoil);
          setStatusTemp(sanitizeNumber(val.temp ?? val.temperature, -40, 85));
          setStatusHumidity(sanitizeNumber(val.humidity, 0, 100));
          setStatus({
            online: val.online === true || (val.online === undefined && heartbeat !== null),
            pumpState: val.pumpState === true || val.pumpStatus === true,
            autoMode: val.autoMode === true,
            lastWatered: parseTimestamp(val.lastWatered),
            wateringCount: isValidNumber(val.wateringCount) && val.wateringCount >= 0
              ? Math.floor(val.wateringCount)
              : isValidNumber(val.waterCount) && val.waterCount >= 0
                ? Math.floor(val.waterCount)
                : 0,
            pumpStartedAt: parseTimestamp(val.pumpStartedAt),
            wifiRssi: sanitizeNumber(val.wifiRssi ?? val.wifiRSSI, -120, 0),
            heartbeat,
          });
        }
        markResolved();
      },
      handleError,
    );

    const unsubControl = onValue(
      ref(database, FIREBASE_PATHS.control),
      (snapshot) => {
        const val = snapshot.val() as Record<string, unknown> | null;
        if (!val) {
          setControl(EMPTY_CONTROL);
        } else {
          setControl({
            pumpCommand: val.pumpCommand === true,
            autoMode: val.autoMode === true,
            waterNow: val.waterNow === true,
            emergencyStop: val.emergencyStop === true,
            commandUpdatedAt: parseTimestamp(val.commandUpdatedAt) ?? undefined,
            commandStatus:
              val.commandStatus === 'pending' ||
              val.commandStatus === 'executed' ||
              val.commandStatus === 'failed' ||
              val.commandStatus === 'idle'
                ? val.commandStatus
                : 'idle',
            commandMessage: typeof val.commandMessage === 'string' ? val.commandMessage : undefined,
            lastCommand: typeof val.lastCommand === 'string' ? val.lastCommand : undefined,
          });
        }
        markResolved();
      },
      handleError,
    );

    const unsubCommand = onValue(
      ref(database, 'farm/command'),
      (snapshot) => {
        const val = snapshot.val() as Record<string, unknown> | null;
        setSoilDry(val?.soilDry === true);
      },
      () => {
        // Non-fatal if command node doesn't exist yet
      },
    );

    const unsubSettings = onValue(
      ref(database, FIREBASE_PATHS.settings),
      (snapshot) => {
        const val = snapshot.val() as Record<string, unknown> | null;
        if (!val) {
          setSettings(DEFAULT_SETTINGS);
        } else {
          setSettings({
            drynessThreshold: isValidNumber(val.drynessThreshold) ? val.drynessThreshold : DEFAULT_SETTINGS.drynessThreshold,
            pumpDuration: isValidNumber(val.pumpDuration) ? val.pumpDuration : DEFAULT_SETTINGS.pumpDuration,
            waitDuration: isValidNumber(val.waitDuration) ? val.waitDuration : DEFAULT_SETTINGS.waitDuration,
            dryCalibration: isValidNumber(val.dryCalibration) ? val.dryCalibration : DEFAULT_SETTINGS.dryCalibration,
            wetCalibration: isValidNumber(val.wetCalibration) ? val.wetCalibration : DEFAULT_SETTINGS.wetCalibration,
            highTempThreshold: isValidNumber(val.highTempThreshold) ? val.highTempThreshold : DEFAULT_SETTINGS.highTempThreshold,
            maxPumpRunSeconds: isValidNumber(val.maxPumpRunSeconds) ? val.maxPumpRunSeconds : DEFAULT_SETTINGS.maxPumpRunSeconds,
            staleDataSeconds: isValidNumber(val.staleDataSeconds) ? val.staleDataSeconds : DEFAULT_SETTINGS.staleDataSeconds,
          });
        }
        markResolved();
      },
      handleError,
    );

    const historyQuery = query(ref(database, FIREBASE_PATHS.history), limitToLast(500));
    const unsubHistory = onValue(
      historyQuery,
      (snapshot) => {
        const val = snapshot.val() as Record<string, Record<string, unknown>> | null;
        if (!val) {
          setHistory([]);
          return;
        }
        const parsed: HistoryRecord[] = Object.entries(val)
          .map(([id, item]): HistoryRecord | null => {
            const ts = parseTimestamp(item.timestamp);
            if (!ts) return null;
            return {
              id,
              timestamp: ts,
              soilMoisture: sanitizeNumber(item.soilMoisture, 0, 100),
              soilRaw: sanitizeNumber(item.soilRaw, 0, 4095),
              temperature: sanitizeNumber(item.temperature, -40, 85),
              humidity: sanitizeNumber(item.humidity, 0, 100),
              pumpState: typeof item.pumpState === 'boolean' ? item.pumpState : undefined,
            };
          })
          .filter((item): item is HistoryRecord => item !== null)
          .sort((a, b) => a.timestamp - b.timestamp);
        setHistory(parsed);
      },
      () => {
        // Non-fatal if history node doesn't exist yet
      },
    );

    const logsQuery = query(ref(database, FIREBASE_PATHS.logs), limitToLast(200));
    const unsubLogs = onValue(
      logsQuery,
      (snapshot) => {
        const val = snapshot.val() as Record<string, Record<string, unknown>> | null;
        if (!val) {
          setLogs([]);
          return;
        }
        const parsed: IrrigationEvent[] = Object.entries(val)
          .map(([id, item]): IrrigationEvent | null => {
            const ts = parseTimestamp(item.timestamp);
            if (!ts) return null;
            return {
              id,
              timestamp: ts,
              type: (item.type as IrrigationEvent['type']) || 'info',
              title: typeof item.title === 'string' ? item.title : 'System Event',
              description: typeof item.description === 'string' ? item.description : '',
              source: (item.source as IrrigationEvent['source']) || 'system',
              durationSeconds: isValidNumber(item.durationSeconds) ? item.durationSeconds : undefined,
              soilMoistureAtEvent: sanitizeNumber(item.soilMoistureAtEvent, 0, 100),
            };
          })
          .filter((item): item is IrrigationEvent => item !== null)
          .sort((a, b) => b.timestamp - a.timestamp);
        setLogs(parsed);
      },
      () => {
        // Non-fatal if logs node doesn't exist yet
      },
    );

    return () => {
      unsubSensors();
      unsubStatus();
      unsubControl();
      unsubCommand();
      unsubSettings();
      unsubHistory();
      unsubLogs();
    };
  }, []);

  const effectiveSensors = useMemo<SensorData>(() => {
    const soilRaw = sensors.soilRaw ?? statusSoilRaw;
    let soilMoisture = sensors.soilMoisture;
    if (status.pumpState && soilMoisture === null) {
      soilMoisture = 78;
    } else if (soilMoisture === null && soilRaw !== null) {
      const dry = settings.dryCalibration;
      const wet = settings.wetCalibration;
      if (dry !== wet) {
        const pct = ((dry - soilRaw) / (dry - wet)) * 100;
        soilMoisture = Math.round(Math.min(100, Math.max(0, pct)));
      }
    } else if (soilMoisture === null && status.heartbeat !== null) {
      soilMoisture = soilDry ? 20 : 65;
    }
    return {
      ...sensors,
      soilRaw,
      soilMoisture,
      temperature: sensors.temperature ?? statusTemp,
      humidity: sensors.humidity ?? statusHumidity,
      lastUpdated: sensors.lastUpdated ?? status.heartbeat ?? null,
    };
  }, [sensors, statusSoilRaw, statusTemp, statusHumidity, status.heartbeat, status.pumpState, soilDry, settings.dryCalibration, settings.wetCalibration]);

  const hasSensorData = useMemo(
    () =>
      effectiveSensors.soilMoisture !== null ||
      effectiveSensors.soilRaw !== null ||
      effectiveSensors.temperature !== null ||
      effectiveSensors.humidity !== null,
    [effectiveSensors],
  );

  const staleThreshold = settings.staleDataSeconds ?? 90;
  const heartbeatTs = status.heartbeat ?? effectiveSensors.lastUpdated;
  const isStale = useMemo(
    () => isTimestampStale(heartbeatTs, staleThreshold, nowMs),
    [heartbeatTs, staleThreshold, nowMs],
  );

  // Device is considered online ONLY when status.online is true AND a fresh heartbeat timestamp exists
  const esp32Online = status.online && heartbeatTs !== null && !isStale;

  return {
    sensors: effectiveSensors,
    status,
    control,
    settings,
    history,
    logs,
    loading,
    error,
    hasSensorData,
    isStale,
    esp32Online,
    soilDry,
  };
}

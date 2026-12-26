import { useMemo, useState } from 'react';
import type {
  FirebaseConnectionState,
  SensorData,
  SystemAlert,
  SystemSettings,
  SystemStatus,
} from '@/types/firebase.types';
import { normalizeTimestampMs } from '@/lib/utils';

interface UseAlertsInput {
  firebase: FirebaseConnectionState;
  sensors: SensorData;
  status: SystemStatus;
  settings: SystemSettings;
  esp32Online: boolean;
  isStale: boolean;
  hasSensorData: boolean;
}

export function useAlerts({
  firebase,
  sensors,
  status,
  settings,
  esp32Online,
  isStale,
  hasSensorData,
}: UseAlertsInput) {
  const [acknowledgedIds, setAcknowledgedIds] = useState<Record<string, boolean>>({});

  const alerts = useMemo<SystemAlert[]>(() => {
    const list: SystemAlert[] = [];
    const now = Date.now();

    if (!firebase.initializing && !firebase.connected) {
      list.push({
        id: 'firebase-disconnected',
        severity: 'critical',
        title: 'Firebase Database Disconnected',
        message:
          firebase.error ||
          'Lost real-time connection to Firebase Realtime Database. Live telemetry and pump control are paused.',
        source: 'Cloud Database',
        timestamp: now,
        acknowledged: Boolean(acknowledgedIds['firebase-disconnected']),
      });
    }

    if (firebase.connected && !esp32Online) {
      list.push({
        id: 'esp32-offline',
        severity: 'critical',
        title: 'ESP8266 OFFLINE',
        message: isStale && sensors.lastUpdated
          ? 'No fresh heartbeat received within the configured window. Check power and Wi-Fi on the ESP8266.'
          : 'The ESP8266 node is reporting offline or has not published a heartbeat yet.',
        source: 'ESP8266 Node',
        timestamp: sensors.lastUpdated ? normalizeTimestampMs(sensors.lastUpdated) : now,
        acknowledged: Boolean(acknowledgedIds['esp32-offline']),
      });
    }

    if (sensors.soilMoisture !== null && sensors.soilMoisture < Math.max(15, settings.drynessThreshold - 15)) {
      list.push({
        id: 'soil-critical-dry',
        severity: 'critical',
        title: 'Critically Low Soil Moisture',
        message: `Soil moisture dropped to ${sensors.soilMoisture.toFixed(1)}%, well below the ${settings.drynessThreshold}% threshold.`,
        source: 'Soil Sensor',
        timestamp: sensors.lastUpdated ?? now,
        acknowledged: Boolean(acknowledgedIds['soil-critical-dry']),
        metric: `${sensors.soilMoisture.toFixed(1)}%`,
      });
    } else if (sensors.soilMoisture !== null && sensors.soilMoisture < settings.drynessThreshold) {
      list.push({
        id: 'soil-below-threshold',
        severity: 'warning',
        title: 'Soil Below Dryness Threshold',
        message: `Current moisture (${sensors.soilMoisture.toFixed(1)}%) is below your ${settings.drynessThreshold}% irrigation threshold.`,
        source: 'Soil Sensor',
        timestamp: sensors.lastUpdated ?? now,
        acknowledged: Boolean(acknowledgedIds['soil-below-threshold']),
        metric: `${sensors.soilMoisture.toFixed(1)}%`,
      });
    }

    const highTemp = settings.highTempThreshold ?? 38;
    if (sensors.temperature !== null && sensors.temperature >= highTemp) {
      list.push({
        id: 'temp-high',
        severity: 'warning',
        title: 'High Ambient Temperature',
        message: `Ambient temperature reached ${sensors.temperature.toFixed(1)}°C (threshold: ${highTemp}°C). Monitor crop evaporation.`,
        source: 'DHT Sensor',
        timestamp: sensors.lastUpdated ?? now,
        acknowledged: Boolean(acknowledgedIds['temp-high']),
        metric: `${sensors.temperature.toFixed(1)}°C`,
      });
    }

    if (esp32Online && !hasSensorData) {
      list.push({
        id: 'sensor-missing',
        severity: 'warning',
        title: 'Sensor Reading Missing',
        message: 'ESP8266 is online, but no valid soil or climate sensor readings are present at /farm/sensors.',
        source: 'Sensor Array',
        timestamp: now,
        acknowledged: Boolean(acknowledgedIds['sensor-missing']),
      });
    }

    if (sensors.soilRaw !== null && (sensors.soilRaw <= 50 || sensors.soilRaw >= 4090)) {
      list.push({
        id: 'sensor-fault-raw',
        severity: 'warning',
        title: 'Possible Soil Sensor Fault',
        message: `Raw ADC value (${sensors.soilRaw}) is pinned at an extreme boundary. Check probe wiring and calibration.`,
        source: 'ADC Probe',
        timestamp: sensors.lastUpdated ?? now,
        acknowledged: Boolean(acknowledgedIds['sensor-fault-raw']),
        metric: `${sensors.soilRaw} raw`,
      });
    }

    const maxRun = settings.maxPumpRunSeconds ?? 180;
    if (status.pumpState && status.pumpStartedAt && (now - normalizeTimestampMs(status.pumpStartedAt)) / 1000 > maxRun) {
      list.push({
        id: 'pump-long-run',
        severity: 'critical',
        title: 'Abnormally Long Pump Operation',
        message: `Pump has been active longer than the ${maxRun}s safety limit. Inspect water source and relay immediately.`,
        source: 'Pump Relay',
        timestamp: normalizeTimestampMs(status.pumpStartedAt),
        acknowledged: Boolean(acknowledgedIds['pump-long-run']),
      });
    }

    if (firebase.connected && esp32Online && list.length === 0) {
      list.push({
        id: 'system-nominal',
        severity: 'info',
        title: 'All Systems Operating Normally',
        message: 'ESP32 telemetry is fresh, sensor values are within valid bounds, and Firebase is connected.',
        source: 'JalaMitra Monitor',
        timestamp: sensors.lastUpdated ?? now,
        acknowledged: Boolean(acknowledgedIds['system-nominal']),
      });
    }

    return list;
  }, [acknowledgedIds, esp32Online, firebase, hasSensorData, isStale, sensors, settings, status]);

  const acknowledge = (id: string) => {
    setAcknowledgedIds((prev) => ({ ...prev, [id]: true }));
  };

  const acknowledgeAll = () => {
    const next: Record<string, boolean> = {};
    for (const a of alerts) next[a.id] = true;
    setAcknowledgedIds((prev) => ({ ...prev, ...next }));
  };

  const unacknowledgedCount = alerts.filter((a) => !a.acknowledged && a.severity !== 'info').length;

  return { alerts, acknowledge, acknowledgeAll, unacknowledgedCount };
}

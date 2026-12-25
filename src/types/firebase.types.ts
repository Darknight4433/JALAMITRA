export interface SensorData {
  soilMoisture: number | null;
  soilRaw: number | null;
  temperature: number | null;
  humidity: number | null;
  lastUpdated: number | null;
}

export type CommandStatus = 'idle' | 'pending' | 'executed' | 'failed';

export interface SystemStatus {
  online: boolean;
  pumpState: boolean;
  autoMode: boolean;
  lastWatered: number | null;
  wateringCount: number;
  pumpStartedAt?: number | null;
  wifiRssi?: number | null;
  heartbeat?: number | null;
}

export interface ControlState {
  pumpCommand: boolean;
  autoMode: boolean;
  waterNow: boolean;
  emergencyStop?: boolean;
  commandUpdatedAt?: number;
  commandStatus?: CommandStatus;
  commandMessage?: string;
  lastCommand?: string;
}

export interface SystemSettings {
  drynessThreshold: number;
  pumpDuration: number;
  waitDuration: number;
  dryCalibration: number;
  wetCalibration: number;
  highTempThreshold?: number;
  maxPumpRunSeconds?: number;
  staleDataSeconds?: number;
}

export interface HistoryRecord {
  id: string;
  timestamp: number;
  soilMoisture: number | null;
  soilRaw: number | null;
  temperature: number | null;
  humidity: number | null;
  pumpState?: boolean;
}

export interface IrrigationEvent {
  id: string;
  timestamp: number;
  type: 'manual_start' | 'manual_stop' | 'auto_start' | 'auto_stop' | 'water_now' | 'emergency_stop' | 'settings_change' | 'connection' | 'info';
  title: string;
  description: string;
  source: 'dashboard' | 'esp32' | 'system';
  durationSeconds?: number;
  soilMoistureAtEvent?: number | null;
}

export type AlertSeverity = 'critical' | 'warning' | 'info';

export interface SystemAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  message: string;
  source: string;
  timestamp: number;
  acknowledged: boolean;
  metric?: string;
}

export interface FarmDatabaseSnapshot {
  sensors: Partial<SensorData> | null;
  status: Partial<SystemStatus> | null;
  control: Partial<ControlState> | null;
  settings: Partial<SystemSettings> | null;
  history: Record<string, Partial<HistoryRecord>> | null;
  logs: Record<string, Partial<IrrigationEvent>> | null;
}

export interface FirebaseConnectionState {
  connected: boolean;
  initializing: boolean;
  error: string | null;
  lastConnectedAt: number | null;
}

export const DEFAULT_SETTINGS: SystemSettings = {
  drynessThreshold: 35,
  pumpDuration: 15,
  waitDuration: 300,
  dryCalibration: 3200,
  wetCalibration: 1200,
  highTempThreshold: 38,
  maxPumpRunSeconds: 180,
  staleDataSeconds: 90,
};

export const FIREBASE_PATHS = {
  farm: 'farm',
  sensors: 'farm/sensors',
  status: 'farm/status',
  control: 'farm/control',
  settings: 'farm/settings',
  history: 'farm/history',
  logs: 'farm/logs',
  connected: '.info/connected',
} as const;

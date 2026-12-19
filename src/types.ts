export type NavTab =
  | 'dashboard'
  | 'monitoring'
  | 'band'
  | 'history'
  | 'contacts'
  | 'profile'
  | 'about';

export type ReadingSource = 'SIMULATED' | 'MANUAL' | 'BAND';

export type HeartRateStatus = 'Low' | 'Normal' | 'Elevated' | 'High';

export type MonitoringScenario =
  | 'resting'
  | 'walk'
  | 'elevated'
  | 'spike'
  | 'low';

export type BandStatus =
  | 'disconnected'
  | 'scanning'
  | 'connecting'
  | 'connected'
  | 'error';

export type BandConnectionMode = 'none' | 'bluetooth' | 'simulated';

export interface BandState {
  status: BandStatus;
  mode: BandConnectionMode;
  deviceName: string | null;
  deviceId: string | null;
  batteryLevel: number | null;
  signalPercent: number | null;
  sensorContact: 'detected' | 'not-detected' | 'unknown';
  liveBpm: number | null;
  rrIntervalMs: number | null;
  lastPacketAt: string | null;
  packetsReceived: number;
  errorMessage: string | null;
  autoLogReadings: boolean;
}

export interface HeartRateReading {
  id: string;
  bpm: number;
  timestamp: string; // ISO string
  source: ReadingSource;
  note?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
  isPrimary: boolean;
}

export interface UserProfile {
  fullName: string;
  accountType: string;
  email: string;
  age: number;
  restingBaseline: number;
}

export interface AlertThresholds {
  lowBpm: number;
  elevatedBpm: number;
  highBpm: number;
}

export interface UserPreferences {
  defaultChartRange: 'today' | 'week' | 'all';
  soundAlerts: boolean;
  showDisclaimer: boolean;
}

export interface SimulatedAlertLog {
  id: string;
  triggeredAt: string;
  contactName: string;
  contactPhone: string;
  bpm: number;
  outcome: 'Completed' | 'Cancelled';
}

export interface PulseGuardState {
  readings: HeartRateReading[];
  contacts: EmergencyContact[];
  profile: UserProfile;
  thresholds: AlertThresholds;
  preferences: UserPreferences;
  alertLogs: SimulatedAlertLog[];
  demoMode: boolean;
}

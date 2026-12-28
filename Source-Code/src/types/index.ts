export type ThemePreference = 'system' | 'light' | 'dark';

export type AlertType = 'sos' | 'checkin' | 'timer' | 'location_share';

export type AlertStatus = 'active' | 'resolved' | 'cancelled';

export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number | null;
  address?: string | null;
  updatedAt: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
  createdAt: string;
}

export interface AlertRecord {
  id: string;
  type: AlertType;
  title: string;
  message: string;
  status: AlertStatus;
  timestamp: string;
  resolvedAt?: string;
  location?: Coordinates | null;
  contactsNotified: string[];
  notes?: string;
}

export interface SafetyTimerState {
  isActive: boolean;
  isPaused: boolean;
  label: string;
  durationSeconds: number;
  remainingSeconds: number;
  startedAt: string | null;
  endsAt: string | null;
}

export interface EmergencyHotline {
  id: string;
  label: string;
  number: string;
  description: string;
  icon: 'shield' | 'medical' | 'flame' | 'call';
}

export interface RegionPreset {
  id: string;
  name: string;
  primaryNumber: string;
  hotlines: EmergencyHotline[];
}

export interface UserProfile {
  name: string;
  bloodGroup: string;
  medicalNotes: string;
}

export interface AppSettings {
  theme: ThemePreference;
  sosCountdownSeconds: 0 | 3 | 5 | 10;
  includeLocation: boolean;
  hapticsEnabled: boolean;
  vibrationPatternEnabled: boolean;
  regionId: string;
  customMessage: string;
  profile: UserProfile;
}

export interface AlertiaStateSnapshot {
  contacts: EmergencyContact[];
  alerts: AlertRecord[];
  settings: AppSettings;
}

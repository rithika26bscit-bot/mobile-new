import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../constants/defaults';
import { AlertRecord, AlertiaStateSnapshot, AppSettings, EmergencyContact } from '../types';

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Persistence errors should never crash emergency interactions.
  }
}

export async function loadAlertiaSnapshot(): Promise<AlertiaStateSnapshot> {
  const [contacts, alerts, savedSettings] = await Promise.all([
    readJson<EmergencyContact[]>(STORAGE_KEYS.CONTACTS, []),
    readJson<AlertRecord[]>(STORAGE_KEYS.ALERTS, []),
    readJson<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, {}),
  ]);

  const settings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...savedSettings,
    profile: {
      ...DEFAULT_SETTINGS.profile,
      ...(savedSettings.profile ?? {}),
    },
  };

  return { contacts, alerts, settings };
}

export async function saveContacts(contacts: EmergencyContact[]): Promise<void> {
  await writeJson(STORAGE_KEYS.CONTACTS, contacts);
}

export async function saveAlerts(alerts: AlertRecord[]): Promise<void> {
  await writeJson(STORAGE_KEYS.ALERTS, alerts);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await writeJson(STORAGE_KEYS.SETTINGS, settings);
}

export async function clearAllStorage(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.CONTACTS,
      STORAGE_KEYS.ALERTS,
      STORAGE_KEYS.SETTINGS,
    ]);
  } catch {
    // Ignore storage clear failures safely.
  }
}

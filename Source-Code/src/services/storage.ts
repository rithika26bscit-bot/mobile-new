import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_SETTINGS,
  getStarterRecords,
  getStarterUpdates,
  STORAGE_KEYS,
} from '../constants/defaults';
import {
  AlertiaSnapshot,
  AppSettings,
  GuideProgress,
  NotificationRecord,
  UpdateLogEntry,
} from '../types';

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
    // Keep app usable even if storage write fails transiently.
  }
}

export async function loadAlertiaSnapshot(): Promise<AlertiaSnapshot> {
  const [storedRecords, storedUpdates, guideProgress, storedSettings] = await Promise.all([
    readJson<NotificationRecord[] | null>(STORAGE_KEYS.RECORDS, null),
    readJson<UpdateLogEntry[] | null>(STORAGE_KEYS.UPDATES, null),
    readJson<GuideProgress>(STORAGE_KEYS.GUIDE, {
      completedTopicIds: [],
      completedPrepItemIds: [],
    }),
    readJson<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, {}),
  ]);

  const records = storedRecords ?? getStarterRecords();
  const updates = storedUpdates ?? getStarterUpdates();
  const settings: AppSettings = {
    ...DEFAULT_SETTINGS,
    ...storedSettings,
  };

  return { records, updates, guideProgress, settings };
}

export async function saveRecords(records: NotificationRecord[]): Promise<void> {
  await writeJson(STORAGE_KEYS.RECORDS, records);
}

export async function saveUpdates(updates: UpdateLogEntry[]): Promise<void> {
  await writeJson(STORAGE_KEYS.UPDATES, updates);
}

export async function saveGuideProgress(progress: GuideProgress): Promise<void> {
  await writeJson(STORAGE_KEYS.GUIDE, progress);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await writeJson(STORAGE_KEYS.SETTINGS, settings);
}

export async function clearAllStorage(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.RECORDS,
      STORAGE_KEYS.UPDATES,
      STORAGE_KEYS.GUIDE,
      STORAGE_KEYS.SETTINGS,
    ]);
  } catch {
    // Ignore storage clear errors safely.
  }
}

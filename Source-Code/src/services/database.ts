import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SQLite from 'expo-sqlite';
import {
  DEFAULT_SETTINGS,
  getStarterRecords,
  getStarterUpdates,
  STORAGE_KEYS,
} from '../constants/defaults';
import {
  AlertiaSnapshot,
  AppSettings,
  ChecklistItem,
  GuideProgress,
  NotificationRecord,
  UpdateLogEntry,
} from '../types';

const DB_NAME = 'alertia.db';
const META_SETTINGS_KEY = 'settings';
const META_GUIDE_KEY = 'guide_progress';
const META_SEEDED_KEY = 'db_seeded';

export interface DatabaseStatus {
  engine: 'sqlite' | 'async_storage';
  dbName: string;
  isReady: boolean;
  lastSavedAt: string | null;
}

interface RecordRow {
  id: string;
  title: string;
  description: string;
  source_app: string;
  category: string;
  priority: string;
  delivery_mode: string;
  status: string;
  scheduled_date: string;
  scheduled_time: string;
  reminder_enabled: number;
  reminder_date: string;
  reminder_time: string;
  quiet_hours: string;
  action_required: string;
  notes: string;
  checklist_json: string;
  created_at: string;
  updated_at: string;
}

interface UpdateRow {
  id: string;
  record_id: string;
  record_title: string;
  type: string;
  summary: string;
  timestamp: string;
}

let dbInstance: SQLite.SQLiteDatabase | null = null;
let activeEngine: 'sqlite' | 'async_storage' = 'sqlite';
let initPromise: Promise<SQLite.SQLiteDatabase | null> | null = null;

function safeParseChecklist(raw: string): ChecklistItem[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChecklistItem[]) : [];
  } catch {
    return [];
  }
}

function rowToRecord(row: RecordRow): NotificationRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    sourceApp: row.source_app,
    category: row.category as NotificationRecord['category'],
    priority: row.priority as NotificationRecord['priority'],
    deliveryMode: row.delivery_mode as NotificationRecord['delivery_mode'],
    status: row.status as NotificationRecord['status'],
    scheduledDate: row.scheduled_date,
    scheduledTime: row.scheduled_time,
    reminderEnabled: row.reminder_enabled === 1,
    reminderDate: row.reminder_date,
    reminderTime: row.reminder_time,
    quietHours: row.quiet_hours,
    actionRequired: row.action_required,
    notes: row.notes,
    checklist: safeParseChecklist(row.checklist_json),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function createSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS notification_records (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      source_app TEXT NOT NULL,
      category TEXT NOT NULL,
      priority TEXT NOT NULL,
      delivery_mode TEXT NOT NULL,
      status TEXT NOT NULL,
      scheduled_date TEXT DEFAULT '',
      scheduled_time TEXT DEFAULT '',
      reminder_enabled INTEGER DEFAULT 0,
      reminder_date TEXT DEFAULT '',
      reminder_time TEXT DEFAULT '',
      quiet_hours TEXT DEFAULT '',
      action_required TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      checklist_json TEXT DEFAULT '[]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS update_logs (
      id TEXT PRIMARY KEY NOT NULL,
      record_id TEXT NOT NULL,
      record_title TEXT NOT NULL,
      type TEXT NOT NULL,
      summary TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY NOT NULL,
      value_json TEXT NOT NULL
    );
  `);
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase | null> {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await createSchema(db);
      dbInstance = db;
      activeEngine = 'sqlite';
      return db;
    } catch {
      // Fallback cleanly to AsyncStorage on environments where native SQLite is unavailable.
      activeEngine = 'async_storage';
      return null;
    }
  })();

  return initPromise;
}

export function getActiveEngine(): 'sqlite' | 'async_storage' {
  return activeEngine;
}

async function readMetaJson<T>(db: SQLite.SQLiteDatabase, key: string): Promise<T | null> {
  const row = await db.getFirstAsync<{ value_json: string }>(
    'SELECT value_json FROM app_meta WHERE key = ?',
    key
  );
  if (!row) return null;
  try {
    return JSON.parse(row.value_json) as T;
  } catch {
    return null;
  }
}

async function writeMetaJson<T>(
  db: SQLite.SQLiteDatabase,
  key: string,
  value: T
): Promise<void> {
  await db.runAsync(
    'INSERT OR REPLACE INTO app_meta (key, value_json) VALUES (?, ?)',
    key,
    JSON.stringify(value)
  );
}

async function upsertRecordInternal(
  db: SQLite.SQLiteDatabase,
  record: NotificationRecord
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO notification_records (
      id, title, description, source_app, category, priority, delivery_mode, status,
      scheduled_date, scheduled_time, reminder_enabled, reminder_date, reminder_time,
      quiet_hours, action_required, notes, checklist_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    record.id,
    record.title,
    record.description ?? '',
    record.sourceApp,
    record.category,
    record.priority,
    record.deliveryMode,
    record.status,
    record.scheduledDate ?? '',
    record.scheduledTime ?? '',
    record.reminderEnabled ? 1 : 0,
    record.reminderDate ?? '',
    record.reminderTime ?? '',
    record.quietHours,
    record.actionRequired,
    record.notes,
    JSON.stringify(record.checklist),
    record.createdAt,
    record.updatedAt
  );
}

async function insertUpdateInternal(
  db: SQLite.SQLiteDatabase,
  entry: UpdateLogEntry
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO update_logs (
      id, record_id, record_title, type, summary, timestamp
    ) VALUES (?, ?, ?, ?, ?, ?)`,
    entry.id,
    entry.recordId,
    entry.recordTitle,
    entry.type,
    entry.summary,
    entry.timestamp
  );
}

async function readAsyncFallbackSnapshot(): Promise<AlertiaSnapshot> {
  const read = async <T>(key: string, fallback: T): Promise<T> => {
    try {
      const raw = await AsyncStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  };

  const [storedRecords, storedUpdates, guideProgress, storedSettings] = await Promise.all([
    read<NotificationRecord[] | null>(STORAGE_KEYS.RECORDS, null),
    read<UpdateLogEntry[] | null>(STORAGE_KEYS.UPDATES, null),
    read<GuideProgress>(STORAGE_KEYS.GUIDE, {
      completedTopicIds: [],
      completedPrepItemIds: [],
    }),
    read<Partial<AppSettings>>(STORAGE_KEYS.SETTINGS, {}),
  ]);

  return {
    records: storedRecords ?? getStarterRecords(),
    updates: storedUpdates ?? getStarterUpdates(),
    guideProgress,
    settings: { ...DEFAULT_SETTINGS, ...storedSettings },
  };
}

export async function loadDatabaseSnapshot(): Promise<{
  snapshot: AlertiaSnapshot;
  status: DatabaseStatus;
}> {
  const db = await getDatabase();
  if (!db) {
    const snapshot = await readAsyncFallbackSnapshot();
    return {
      snapshot,
      status: {
        engine: 'async_storage',
        dbName: 'AsyncStorage',
        isReady: true,
        lastSavedAt: new Date().toISOString(),
      },
    };
  }

  const seeded = await readMetaJson<boolean>(db, META_SEEDED_KEY);
  if (!seeded) {
    // One-time migration from AsyncStorage if records already existed before SQLite.
    const legacySnapshot = await readAsyncFallbackSnapshot();
    await db.withTransactionAsync(async () => {
      for (const rec of legacySnapshot.records) {
        await upsertRecordInternal(db, rec);
      }
      for (const upd of legacySnapshot.updates) {
        await insertUpdateInternal(db, upd);
      }
      await writeMetaJson(db, META_GUIDE_KEY, legacySnapshot.guideProgress);
      await writeMetaJson(db, META_SETTINGS_KEY, legacySnapshot.settings);
      await writeMetaJson(db, META_SEEDED_KEY, true);
    });
  }

  const [recordRows, updateRows, storedGuide, storedSettings] = await Promise.all([
    db.getAllAsync<RecordRow>(
      'SELECT * FROM notification_records ORDER BY datetime(updated_at) DESC'
    ),
    db.getAllAsync<UpdateRow>(
      'SELECT * FROM update_logs ORDER BY datetime(timestamp) DESC LIMIT 120'
    ),
    readMetaJson<GuideProgress>(db, META_GUIDE_KEY),
    readMetaJson<Partial<AppSettings>>(db, META_SETTINGS_KEY),
  ]);

  const records = recordRows.map(rowToRecord);
  const updates: UpdateLogEntry[] = updateRows.map((row) => ({
    id: row.id,
    recordId: row.record_id,
    recordTitle: row.record_title,
    type: row.type as UpdateLogEntry['type'],
    summary: row.summary,
    timestamp: row.timestamp,
  }));

  const snapshot: AlertiaSnapshot = {
    records,
    updates,
    guideProgress: storedGuide ?? {
      completedTopicIds: [],
      completedPrepItemIds: [],
    },
    settings: {
      ...DEFAULT_SETTINGS,
      ...(storedSettings ?? {}),
    },
  };

  return {
    snapshot,
    status: {
      engine: 'sqlite',
      dbName: DB_NAME,
      isReady: true,
      lastSavedAt: new Date().toISOString(),
    },
  };
}

export async function dbReplaceAllRecords(records: NotificationRecord[]): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    await AsyncStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    return;
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM notification_records');
    for (const rec of records) {
      await upsertRecordInternal(db, rec);
    }
  });
}

export async function dbReplaceAllUpdates(updates: UpdateLogEntry[]): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    await AsyncStorage.setItem(STORAGE_KEYS.UPDATES, JSON.stringify(updates));
    return;
  }

  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM update_logs');
    for (const upd of updates.slice(0, 120)) {
      await insertUpdateInternal(db, upd);
    }
  });
}

export async function dbSaveGuideProgress(progress: GuideProgress): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    await AsyncStorage.setItem(STORAGE_KEYS.GUIDE, JSON.stringify(progress));
    return;
  }
  await writeMetaJson(db, META_GUIDE_KEY, progress);
}

export async function dbSaveSettings(settings: AppSettings): Promise<void> {
  const db = await getDatabase();
  if (!db) {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return;
  }
  await writeMetaJson(db, META_SETTINGS_KEY, settings);
}

export async function dbClearAllData(): Promise<void> {
  const db = await getDatabase();
  if (db) {
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM notification_records');
      await db.runAsync('DELETE FROM update_logs');
      await db.runAsync('DELETE FROM app_meta');
      await writeMetaJson(db, META_SEEDED_KEY, true);
    });
  }
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.RECORDS,
      STORAGE_KEYS.UPDATES,
      STORAGE_KEYS.GUIDE,
      STORAGE_KEYS.SETTINGS,
    ]);
  } catch {
    // Ignore storage cleanup errors safely.
  }
}

export async function dbCountRecords(): Promise<number> {
  const db = await getDatabase();
  if (!db) {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.RECORDS);
    if (!raw) return 0;
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  }
  const row = await db.getFirstAsync<{ cnt: number }>(
    'SELECT COUNT(*) as cnt FROM notification_records'
  );
  return row?.cnt ?? 0;
}

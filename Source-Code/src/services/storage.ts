import {
  DatabaseStatus,
  dbClearAllData,
  dbCountRecords,
  dbReplaceAllRecords,
  dbReplaceAllUpdates,
  dbSaveGuideProgress,
  dbSaveSettings,
  loadDatabaseSnapshot,
} from './database';
import {
  AlertiaSnapshot,
  AppSettings,
  GuideProgress,
  NotificationRecord,
  UpdateLogEntry,
} from '../types';

export type { DatabaseStatus };

export async function loadAlertiaSnapshot(): Promise<{
  snapshot: AlertiaSnapshot;
  dbStatus: DatabaseStatus;
}> {
  const result = await loadDatabaseSnapshot();
  return { snapshot: result.snapshot, dbStatus: result.status };
}

export async function saveRecords(records: NotificationRecord[]): Promise<void> {
  await dbReplaceAllRecords(records);
}

export async function saveUpdates(updates: UpdateLogEntry[]): Promise<void> {
  await dbReplaceAllUpdates(updates);
}

export async function saveGuideProgress(progress: GuideProgress): Promise<void> {
  await dbSaveGuideProgress(progress);
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await dbSaveSettings(settings);
}

export async function clearAllStorage(): Promise<void> {
  await dbClearAllData();
}

export async function getStoredRecordCount(): Promise<number> {
  return dbCountRecords();
}

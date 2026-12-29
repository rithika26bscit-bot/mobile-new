import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  createDefaultChecklist,
  DEFAULT_SETTINGS,
  getStarterRecords,
  getStarterUpdates,
} from '../constants/defaults';
import {
  clearAllStorage,
  DatabaseStatus,
  getStoredRecordCount,
  loadAlertiaSnapshot,
  saveGuideProgress,
  saveRecords,
  saveSettings,
  saveUpdates,
} from '../services/storage';
import {
  AppSettings,
  DeliveryMode,
  GuideProgress,
  NotificationRecord,
  RecordCategory,
  RecordPriority,
  RecordStatus,
  StatusSummaryStats,
  UpdateLogEntry,
  UpdateLogType,
} from '../types';
import { getStatusLabel } from '../utils/format';
import { generateId } from '../utils/id';
import { computeSummaryStats } from '../utils/summary';

export interface RecordFormInput {
  title: string;
  description?: string;
  sourceApp: string;
  category: RecordCategory;
  priority: RecordPriority;
  deliveryMode: DeliveryMode;
  scheduledDate?: string;
  scheduledTime?: string;
  reminderEnabled?: boolean;
  reminderDate?: string;
  reminderTime?: string;
  quietHours: string;
  actionRequired: string;
  notes: string;
  status?: RecordStatus;
}

interface AlertiaContextValue {
  isHydrated: boolean;
  dbStatus: DatabaseStatus;
  records: NotificationRecord[];
  updates: UpdateLogEntry[];
  guideProgress: GuideProgress;
  settings: AppSettings;
  summaryStats: StatusSummaryStats;

  addRecord: (input: RecordFormInput) => NotificationRecord;
  updateRecord: (id: string, input: RecordFormInput) => void;
  changeRecordStatus: (id: string, status: RecordStatus) => void;
  togglePendingCompleted: (id: string) => void;
  toggleImportant: (id: string) => void;
  updateReminder: (
    id: string,
    reminder: { enabled: boolean; date: string; time: string }
  ) => void;
  toggleChecklistItem: (recordId: string, itemId: string) => void;
  addProgressNote: (recordId: string, note: string) => void;
  deleteRecord: (id: string) => void;

  toggleGuideTopic: (topicId: string) => void;
  togglePrepItem: (itemId: string) => void;

  updateSettings: (partial: Partial<AppSettings>) => void;
  loginWithEmail: (email: string) => void;
  registerUser: (name: string, email: string) => void;
  logout: () => void;
  markWelcomeSeen: () => void;
  resetWelcome: () => void;
  loadSampleData: () => void;
  clearUpdates: () => void;
  verifyDatabasePersistence: () => Promise<number>;
  resetAllData: () => Promise<void>;
}

const AlertiaContext = createContext<AlertiaContextValue | null>(null);

function makeUpdateLog(
  recordId: string,
  recordTitle: string,
  type: UpdateLogType,
  summary: string
): UpdateLogEntry {
  return {
    id: generateId('upd'),
    recordId,
    recordTitle,
    type,
    summary,
    timestamp: new Date().toISOString(),
  };
}

export function AlertiaProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [dbStatus, setDbStatus] = useState<DatabaseStatus>({
    engine: 'sqlite',
    dbName: 'alertia.db',
    isReady: false,
    lastSavedAt: null,
  });
  const [records, setRecords] = useState<NotificationRecord[]>([]);
  const [updates, setUpdates] = useState<UpdateLogEntry[]>([]);
  const [guideProgress, setGuideProgress] = useState<GuideProgress>({
    completedTopicIds: [],
    completedPrepItemIds: [],
  });
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { snapshot, dbStatus: initialStatus } = await loadAlertiaSnapshot();
      if (!mounted) return;
      setRecords(snapshot.records);
      setUpdates(snapshot.updates);
      setGuideProgress(snapshot.guideProgress);
      setSettings(snapshot.settings);
      setDbStatus(initialStatus);
      setIsHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    void (async () => {
      await saveRecords(records);
      setDbStatus((prev) => ({ ...prev, lastSavedAt: new Date().toISOString() }));
    })();
  }, [records, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void saveUpdates(updates);
  }, [updates, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void saveGuideProgress(guideProgress);
  }, [guideProgress, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void saveSettings(settings);
  }, [settings, isHydrated]);

  const appendUpdate = useCallback((entry: UpdateLogEntry) => {
    setUpdates((prev) => [entry, ...prev].slice(0, 120));
  }, []);

  const addRecord = useCallback(
    (input: RecordFormInput): NotificationRecord => {
      const now = new Date().toISOString();
      const hasAction = input.actionRequired.trim().length > 0;
      const hasQuiet = input.quietHours.trim().length > 0;
      const checklist = createDefaultChecklist({
        source: input.sourceApp.trim().length > 0,
        delivery: true,
        quiet: hasQuiet,
        action: hasAction,
      });
      const allDone = checklist.every((c) => c.completed);
      const status: RecordStatus = input.status ?? (allDone ? 'active' : 'needs_info');

      const record: NotificationRecord = {
        id: generateId('rec'),
        title: input.title.trim(),
        description: (input.description ?? '').trim(),
        sourceApp: input.sourceApp.trim() || 'Alertia',
        category: input.category,
        priority: input.priority,
        deliveryMode: input.deliveryMode,
        status,
        scheduledDate: (input.scheduledDate ?? '').trim(),
        scheduledTime: (input.scheduledTime ?? '').trim(),
        reminderEnabled: input.reminderEnabled ?? false,
        reminderDate: (input.reminderDate ?? '').trim(),
        reminderTime: (input.reminderTime ?? '').trim(),
        quietHours: input.quietHours.trim(),
        actionRequired: input.actionRequired.trim(),
        notes: input.notes.trim(),
        checklist,
        createdAt: now,
        updatedAt: now,
      };

      setRecords((prev) => [record, ...prev]);
      appendUpdate(
        makeUpdateLog(
          record.id,
          record.title,
          'created',
          `Created record for ${record.sourceApp} (${getStatusLabel(status)}).`
        )
      );
      return record;
    },
    [appendUpdate]
  );

  const updateRecord = useCallback(
    (id: string, input: RecordFormInput) => {
      const existing = records.find((r) => r.id === id);
      const now = new Date().toISOString();
      const changedFields: string[] = [];

      if (existing) {
        if (existing.title !== input.title.trim()) changedFields.push('title');
        if ((existing.description ?? '') !== (input.description ?? '').trim()) changedFields.push('description');
        if ((existing.scheduledDate ?? '') !== (input.scheduledDate ?? '').trim()) changedFields.push('date');
        if ((existing.scheduledTime ?? '') !== (input.scheduledTime ?? '').trim()) changedFields.push('time');
        if (Boolean(existing.reminderEnabled) !== Boolean(input.reminderEnabled)) changedFields.push('reminder');
        if (existing.category !== input.category) changedFields.push('category');
        if (existing.priority !== input.priority) changedFields.push('priority');
        if (existing.deliveryMode !== input.deliveryMode) changedFields.push('delivery mode');
        if (existing.quietHours !== input.quietHours.trim()) changedFields.push('quiet hours');
        if (input.status && existing.status !== input.status) changedFields.push('status');
        if (existing.sourceApp !== (input.sourceApp.trim() || existing.sourceApp)) changedFields.push('source app');
        if (existing.notes !== input.notes.trim()) changedFields.push('notes');
      }

      setRecords((prev) =>
        prev.map((rec) => {
          if (rec.id !== id) return rec;
          return {
            ...rec,
            title: input.title.trim(),
            description: (input.description ?? rec.description ?? '').trim(),
            sourceApp: input.sourceApp.trim() || rec.sourceApp,
            category: input.category,
            priority: input.priority,
            deliveryMode: input.deliveryMode,
            status: input.status ?? rec.status,
            scheduledDate: (input.scheduledDate ?? rec.scheduledDate ?? '').trim(),
            scheduledTime: (input.scheduledTime ?? rec.scheduledTime ?? '').trim(),
            reminderEnabled: input.reminderEnabled ?? rec.reminderEnabled ?? false,
            reminderDate: (input.reminderDate ?? rec.reminderDate ?? '').trim(),
            reminderTime: (input.reminderTime ?? rec.reminderTime ?? '').trim(),
            quietHours: input.quietHours.trim(),
            actionRequired: input.actionRequired.trim(),
            notes: input.notes.trim(),
            updatedAt: now,
          };
        })
      );

      const summary =
        changedFields.length > 0
          ? `Updated ${changedFields.join(', ')}.`
          : `Saved details for "${input.title.trim()}".`;
      appendUpdate(makeUpdateLog(id, input.title.trim(), 'updated', summary));
    },
    [records, appendUpdate]
  );

  const changeRecordStatus = useCallback(
    (id: string, status: RecordStatus) => {
      const target = records.find((r) => r.id === id);
      const now = new Date().toISOString();
      setRecords((prev) =>
        prev.map((rec) => (rec.id === id ? { ...rec, status, updatedAt: now } : rec))
      );
      if (target) {
        appendUpdate(
          makeUpdateLog(
            id,
            target.title,
            'status',
            `Changed status to ${getStatusLabel(status)}.`
          )
        );
      }
    },
    [records, appendUpdate]
  );

  const togglePendingCompleted = useCallback(
    (id: string) => {
      const target = records.find((r) => r.id === id);
      if (!target) return;
      const nextStatus: RecordStatus = target.status === 'active' ? 'needs_info' : 'active';
      const now = new Date().toISOString();
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === id ? { ...rec, status: nextStatus, updatedAt: now } : rec
        )
      );
      appendUpdate(
        makeUpdateLog(
          id,
          target.title,
          'status',
          nextStatus === 'active'
            ? 'Marked notification as Completed.'
            : 'Moved notification back to Pending.'
        )
      );
    },
    [records, appendUpdate]
  );

  const toggleImportant = useCallback(
    (id: string) => {
      const target = records.find((r) => r.id === id);
      if (!target) return;
      const nextPriority: RecordPriority = target.priority === 'high' ? 'normal' : 'high';
      const now = new Date().toISOString();
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === id ? { ...rec, priority: nextPriority, updatedAt: now } : rec
        )
      );
      appendUpdate(
        makeUpdateLog(
          id,
          target.title,
          'status',
          nextPriority === 'high'
            ? 'Starred notification as Important.'
            : 'Removed Important star from notification.'
        )
      );
    },
    [records, appendUpdate]
  );

  const updateReminder = useCallback(
    (id: string, reminder: { enabled: boolean; date: string; time: string }) => {
      const target = records.find((r) => r.id === id);
      if (!target) return;
      const now = new Date().toISOString();
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === id
            ? {
                ...rec,
                reminderEnabled: reminder.enabled,
                reminderDate: reminder.date.trim(),
                reminderTime: reminder.time.trim(),
                updatedAt: now,
              }
            : rec
        )
      );
      appendUpdate(
        makeUpdateLog(
          id,
          target.title,
          'updated',
          reminder.enabled
            ? `Reminder set for ${reminder.date.trim()} at ${reminder.time.trim()}.`
            : 'Turned off reminder.'
        )
      );
    },
    [records, appendUpdate]
  );

  const toggleChecklistItem = useCallback(
    (recordId: string, itemId: string) => {
      const target = records.find((r) => r.id === recordId);
      const item = target?.checklist.find((c) => c.id === itemId);
      const nextDone = item ? !item.completed : false;
      const now = new Date().toISOString();

      setRecords((prev) =>
        prev.map((rec) => {
          if (rec.id !== recordId) return rec;
          const checklist = rec.checklist.map((c) =>
            c.id === itemId ? { ...c, completed: !c.completed } : c
          );
          const allComplete = checklist.every((c) => c.completed);
          const nextStatus: RecordStatus =
            allComplete && rec.status === 'needs_info'
              ? 'active'
              : !allComplete && rec.status === 'active'
                ? 'needs_info'
                : rec.status;
          return { ...rec, checklist, status: nextStatus, updatedAt: now };
        })
      );

      if (target && item) {
        appendUpdate(
          makeUpdateLog(
            recordId,
            target.title,
            'checklist',
            `${nextDone ? 'Completed' : 'Reopened'} "${item.label}".`
          )
        );
      }
    },
    [records, appendUpdate]
  );

  const addProgressNote = useCallback(
    (recordId: string, note: string) => {
      const trimmed = note.trim();
      if (!trimmed) return;
      const target = records.find((r) => r.id === recordId);
      const now = new Date().toISOString();
      setRecords((prev) =>
        prev.map((rec) => {
          if (rec.id !== recordId) return rec;
          const mergedNotes = rec.notes.trim()
            ? `${rec.notes.trim()}\n• ${trimmed}`
            : trimmed;
          return { ...rec, notes: mergedNotes, updatedAt: now };
        })
      );
      if (target) {
        appendUpdate(makeUpdateLog(recordId, target.title, 'updated', `Note added: "${trimmed}"`));
      }
    },
    [records, appendUpdate]
  );

  const deleteRecord = useCallback(
    (id: string) => {
      const target = records.find((r) => r.id === id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
      if (target) {
        appendUpdate(makeUpdateLog(id, target.title, 'status', `Removed record "${target.title}".`));
      }
    },
    [records, appendUpdate]
  );

  const toggleGuideTopic = useCallback((topicId: string) => {
    setGuideProgress((prev) => {
      const exists = prev.completedTopicIds.includes(topicId);
      return {
        ...prev,
        completedTopicIds: exists
          ? prev.completedTopicIds.filter((id) => id !== topicId)
          : [...prev.completedTopicIds, topicId],
      };
    });
  }, []);

  const togglePrepItem = useCallback((itemId: string) => {
    setGuideProgress((prev) => {
      const exists = prev.completedPrepItemIds.includes(itemId);
      return {
        ...prev,
        completedPrepItemIds: exists
          ? prev.completedPrepItemIds.filter((id) => id !== itemId)
          : [...prev.completedPrepItemIds, itemId],
      };
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const loginWithEmail = useCallback((email: string) => {
    const cleaned = email.trim().toLowerCase();
    const localPart = cleaned.split('@')[0] ?? '';
    const derivedName = localPart
      ? localPart.replace(/[._-]+/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase())
      : '';
    setSettings((prev) => ({
      ...prev,
      userEmail: cleaned,
      studentName: prev.studentName.trim() ? prev.studentName : derivedName,
      isLoggedIn: true,
      hasSeenWelcome: true,
    }));
  }, []);

  const registerUser = useCallback((name: string, email: string) => {
    setSettings((prev) => ({
      ...prev,
      studentName: name.trim(),
      userEmail: email.trim().toLowerCase(),
      isLoggedIn: true,
      hasSeenWelcome: true,
    }));
  }, []);

  const logout = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      isLoggedIn: false,
    }));
  }, []);

  const markWelcomeSeen = useCallback(() => {
    setSettings((prev) => ({ ...prev, hasSeenWelcome: true }));
  }, []);

  const resetWelcome = useCallback(() => {
    setSettings((prev) => ({ ...prev, hasSeenWelcome: false }));
  }, []);

  const loadSampleData = useCallback(() => {
    setRecords(getStarterRecords());
    setUpdates(getStarterUpdates());
  }, []);

  const clearUpdates = useCallback(() => {
    setUpdates([]);
  }, []);

  const verifyDatabasePersistence = useCallback(async (): Promise<number> => {
    const count = await getStoredRecordCount();
    setDbStatus((prev) => ({ ...prev, lastSavedAt: new Date().toISOString() }));
    return count;
  }, []);

  const resetAllData = useCallback(async () => {
    await clearAllStorage();
    setRecords([]);
    setUpdates([]);
    setGuideProgress({ completedTopicIds: [], completedPrepItemIds: [] });
    setSettings({ ...DEFAULT_SETTINGS, hasSeenWelcome: true });
  }, []);

  const summaryStats = useMemo(() => computeSummaryStats(records), [records]);

  const value = useMemo<AlertiaContextValue>(
    () => ({
      isHydrated,
      dbStatus,
      records,
      updates,
      guideProgress,
      settings,
      summaryStats,
      addRecord,
      updateRecord,
      changeRecordStatus,
      togglePendingCompleted,
      toggleImportant,
      updateReminder,
      toggleChecklistItem,
      addProgressNote,
      deleteRecord,
      toggleGuideTopic,
      togglePrepItem,
      updateSettings,
      loginWithEmail,
      registerUser,
      logout,
      markWelcomeSeen,
      resetWelcome,
      loadSampleData,
      clearUpdates,
      verifyDatabasePersistence,
      resetAllData,
    }),
    [
      isHydrated,
      dbStatus,
      records,
      updates,
      guideProgress,
      settings,
      summaryStats,
      addRecord,
      updateRecord,
      changeRecordStatus,
      togglePendingCompleted,
      toggleImportant,
      updateReminder,
      toggleChecklistItem,
      addProgressNote,
      deleteRecord,
      toggleGuideTopic,
      togglePrepItem,
      updateSettings,
      loginWithEmail,
      registerUser,
      logout,
      markWelcomeSeen,
      resetWelcome,
      loadSampleData,
      clearUpdates,
      verifyDatabasePersistence,
      resetAllData,
    ]
  );

  return <AlertiaContext.Provider value={value}>{children}</AlertiaContext.Provider>;
}

export function useAlertia(): AlertiaContextValue {
  const ctx = useContext(AlertiaContext);
  if (!ctx) throw new Error('useAlertia must be used inside AlertiaProvider');
  return ctx;
}

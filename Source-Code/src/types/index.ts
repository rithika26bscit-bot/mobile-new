export type ThemePreference = 'light' | 'dark' | 'system';

export type RecordCategory =
  | 'Education'
  | 'Government Services'
  | 'College'
  | 'Personal'
  | 'Finance'
  | 'Health'
  | 'Others';

export type RecordPriority = 'high' | 'normal' | 'low';

export type DeliveryMode = 'instant' | 'digest' | 'silent' | 'scheduled';

export type RecordStatus = 'needs_info' | 'active' | 'paused' | 'archived';

export type UpdateLogType = 'created' | 'updated' | 'status' | 'checklist';

export interface ChecklistItem {
  id: string;
  label: string;
  hint: string;
  completed: boolean;
}

export interface NotificationRecord {
  id: string;
  title: string;
  description?: string;
  sourceApp: string;
  category: RecordCategory;
  priority: RecordPriority;
  deliveryMode: DeliveryMode;
  status: RecordStatus;
  scheduledDate?: string;
  scheduledTime?: string;
  reminderEnabled?: boolean;
  reminderDate?: string;
  reminderTime?: string;
  quietHours: string;
  actionRequired: string;
  notes: string;
  checklist: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface UpdateLogEntry {
  id: string;
  recordId: string;
  recordTitle: string;
  type: UpdateLogType;
  summary: string;
  timestamp: string;
}

export interface GuideStep {
  id: string;
  stepNumber: number;
  title: string;
  shortSummary: string;
  plainExplanation: string;
  whatYouNeed: string[];
  tip: string;
  accent: 'blue' | 'purple' | 'indigo' | 'teal';
}

export interface PrepItem {
  id: string;
  label: string;
  whyNeeded: string;
}

export interface GlossaryEntry {
  id: string;
  term: string;
  meaning: string;
  example: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface GuideProgress {
  completedTopicIds: string[];
  completedPrepItemIds: string[];
}

export interface AppSettings {
  theme: ThemePreference;
  largeText: boolean;
  defaultPriority: RecordPriority;
  defaultQuietHoursStart: string;
  defaultQuietHoursEnd: string;
  studentName: string;
  userEmail: string;
  isLoggedIn: boolean;
  hasSeenWelcome: boolean;
}

export interface AlertiaSnapshot {
  records: NotificationRecord[];
  updates: UpdateLogEntry[];
  guideProgress: GuideProgress;
  settings: AppSettings;
}

export interface StatusSummaryStats {
  total: number;
  active: number;
  needsInfo: number;
  paused: number;
  archived: number;
  highPriority: number;
  checklistCompleted: number;
  checklistTotal: number;
  readinessPercent: number;
  byCategory: { category: RecordCategory; count: number; percent: number }[];
  attentionRecords: NotificationRecord[];
}

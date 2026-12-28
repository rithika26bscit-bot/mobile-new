import {
  AppSettings,
  ChecklistItem,
  DeliveryMode,
  NotificationRecord,
  RecordCategory,
  RecordPriority,
  RecordStatus,
  UpdateLogEntry,
} from '../types';
import { generateId } from '../utils/id';

export const STORAGE_KEYS = {
  RECORDS: '@alertia/v2/records',
  UPDATES: '@alertia/v2/updates',
  GUIDE: '@alertia/v2/guide',
  SETTINGS: '@alertia/v2/settings',
} as const;

export const CATEGORIES: RecordCategory[] = [
  'Education',
  'Government Services',
  'College',
  'Personal',
  'Finance',
  'Health',
  'Others',
];

export const PRIORITIES: { key: RecordPriority; label: string; hint: string }[] = [
  { key: 'high', label: 'High', hint: 'Urgent deadlines or must-see alerts' },
  { key: 'normal', label: 'Normal', hint: 'Important, check same day' },
  { key: 'low', label: 'Low', hint: 'Casual updates, review anytime' },
];

export const DELIVERY_MODES: { key: DeliveryMode; label: string; hint: string }[] = [
  { key: 'instant', label: 'Instant', hint: 'Notify immediately' },
  { key: 'digest', label: 'Digest', hint: 'Group into a summary' },
  { key: 'scheduled', label: 'Scheduled', hint: 'At set time window' },
  { key: 'silent', label: 'Silent', hint: 'Quiet tray only' },
];

export const RECORD_STATUSES: { key: RecordStatus; label: string }[] = [
  { key: 'needs_info', label: 'Pending' },
  { key: 'active', label: 'Completed' },
  { key: 'paused', label: 'Paused' },
  { key: 'archived', label: 'Archived' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  largeText: false,
  defaultPriority: 'normal',
  defaultQuietHoursStart: '22:00',
  defaultQuietHoursEnd: '07:00',
  studentName: '',
  userEmail: '',
  isLoggedIn: false,
  hasSeenWelcome: false,
};

export function createDefaultChecklist(preset?: Partial<Record<string, boolean>>): ChecklistItem[] {
  return [
    {
      id: generateId('chk'),
      label: 'Source app or portal confirmed',
      hint: 'Verify the exact app name sending these alerts.',
      completed: preset?.source ?? false,
    },
    {
      id: generateId('chk'),
      label: 'Priority & delivery mode chosen',
      hint: 'Match urgency to Instant, Digest, Scheduled, or Silent.',
      completed: preset?.delivery ?? false,
    },
    {
      id: generateId('chk'),
      label: 'Quiet hours window reviewed',
      hint: 'Check whether this alert should pause during sleep/study.',
      completed: preset?.quiet ?? false,
    },
    {
      id: generateId('chk'),
      label: 'Next action step written down',
      hint: 'Note clearly what to do when this notification arrives.',
      completed: preset?.action ?? false,
    },
  ];
}

export function getStarterRecords(): NotificationRecord[] {
  const now = Date.now();
  const h = (hoursAgo: number) => new Date(now - hoursAgo * 3600 * 1000).toISOString();
  const dayStr = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  return [
    {
      id: 'rec-exam-alerts',
      title: 'Exam Timetable Alerts',
      description: 'Official exam schedule updates, hall numbers, and timing notices from the college portal.',
      sourceApp: 'College Portal',
      category: 'College',
      priority: 'high',
      deliveryMode: 'instant',
      status: 'active',
      scheduledDate: dayStr(0),
      scheduledTime: '09:00 AM',
      quietHours: 'Never mute',
      actionRequired: 'Check room number & update study calendar immediately.',
      notes: 'Keep enabled even during quiet hours for last-minute hall changes.',
      checklist: createDefaultChecklist({ source: true, delivery: true, quiet: true, action: true }),
      createdAt: h(72),
      updatedAt: h(4),
    },
    {
      id: 'rec-lms-assignments',
      title: 'Online Course & Assignments',
      description: 'Lab records, project milestones, and course submission reminders.',
      sourceApp: 'Google Classroom',
      category: 'Education',
      priority: 'high',
      deliveryMode: 'scheduled',
      status: 'active',
      scheduledDate: dayStr(1),
      scheduledTime: '06:00 PM',
      quietHours: '22:00 – 07:00',
      actionRequired: 'Open task details and log due date in weekly planner.',
      notes: 'Scheduled evening check at 18:00 works best for lab submissions.',
      checklist: createDefaultChecklist({ source: true, delivery: true, quiet: true, action: true }),
      createdAt: h(54),
      updatedAt: h(10),
    },
    {
      id: 'rec-fee-reminders',
      title: 'Scholarship & Certificate Notice',
      description: 'Official government scholarship portal updates, verification dates, and document deadlines.',
      sourceApp: 'National Scholarship Portal',
      category: 'Government Services',
      priority: 'normal',
      deliveryMode: 'digest',
      status: 'needs_info',
      scheduledDate: dayStr(3),
      scheduledTime: '12:00 PM',
      quietHours: '22:00 – 08:00',
      actionRequired: 'Confirm receipt email and scholarship deadline.',
      notes: 'Need to double-check final payment window with admin office.',
      checklist: createDefaultChecklist({ source: true, delivery: true, quiet: false, action: false }),
      createdAt: h(30),
      updatedAt: h(2),
    },
    {
      id: 'rec-club-chat',
      title: 'Coding Club Group',
      description: 'Hackathon links, meetup timings, and workshop announcements.',
      sourceApp: 'WhatsApp',
      category: 'Personal',
      priority: 'low',
      deliveryMode: 'silent',
      status: 'paused',
      scheduledDate: dayStr(7),
      scheduledTime: '08:30 PM',
      quietHours: 'During lectures',
      actionRequired: 'Skim hackathon links once a day after classes.',
      notes: 'Temporarily paused during internal exam week.',
      checklist: createDefaultChecklist({ source: true, delivery: true, quiet: true, action: false }),
      createdAt: h(24),
      updatedAt: h(6),
    },
  ];
}

export function getStarterUpdates(): UpdateLogEntry[] {
  const now = Date.now();
  const h = (hoursAgo: number) => new Date(now - hoursAgo * 3600 * 1000).toISOString();

  return [
    {
      id: 'upd-1',
      recordId: 'rec-fee-reminders',
      recordTitle: 'Semester Fee Updates',
      type: 'status',
      summary: 'Marked "Needs Info" until scholarship deadline & quiet hours are confirmed.',
      timestamp: h(2),
    },
    {
      id: 'upd-2',
      recordId: 'rec-exam-alerts',
      recordTitle: 'Exam Timetable Alerts',
      type: 'checklist',
      summary: 'Completed all 4 readiness checks — record is Active and ready.',
      timestamp: h(4),
    },
    {
      id: 'upd-3',
      recordId: 'rec-club-chat',
      recordTitle: 'Coding Club Group',
      type: 'status',
      summary: 'Paused notifications during internal exam week.',
      timestamp: h(6),
    },
    {
      id: 'upd-4',
      recordId: 'rec-lms-assignments',
      recordTitle: 'Assignment Deadlines',
      type: 'created',
      summary: 'Added Google Classroom deadlines with scheduled 18:00 review.',
      timestamp: h(54),
    },
  ];
}

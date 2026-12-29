import { NotificationRecord, RecordCategory, StatusSummaryStats } from '../types';
import { getDeliveryLabel, getPriorityLabel, getStatusLabel } from './format';

export function computeSummaryStats(records: NotificationRecord[]): StatusSummaryStats {
  const total = records.length;
  const active = records.filter((r) => r.status === 'active').length;
  const needsInfo = records.filter((r) => r.status === 'needs_info').length;
  const paused = records.filter((r) => r.status === 'paused').length;
  const archived = records.filter((r) => r.status === 'archived').length;
  const highPriority = records.filter((r) => r.priority === 'high' && r.status !== 'archived').length;

  let checklistCompleted = 0;
  let checklistTotal = 0;
  const categoryMap = new Map<RecordCategory, number>();

  for (const record of records) {
    for (const item of record.checklist) {
      checklistTotal += 1;
      if (item.completed) checklistCompleted += 1;
    }
    categoryMap.set(record.category, (categoryMap.get(record.category) ?? 0) + 1);
  }

  const readinessPercent =
    checklistTotal > 0 ? Math.round((checklistCompleted / checklistTotal) * 100) : total > 0 ? 100 : 0;

  const byCategory = Array.from(categoryMap.entries())
    .map(([category, count]) => ({
      category,
      count,
      percent: total > 0 ? Math.round((count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const attentionRecords = records.filter(
    (r) => r.status === 'needs_info' || r.checklist.some((c) => !c.completed)
  );

  return {
    total,
    active,
    needsInfo,
    paused,
    archived,
    highPriority,
    checklistCompleted,
    checklistTotal,
    readinessPercent,
    byCategory,
    attentionRecords,
  };
}

export function buildSummaryReportText(
  records: NotificationRecord[],
  studentName?: string
): string {
  const stats = computeSummaryStats(records);
  const header = studentName?.trim()
    ? `Alertia Status Summary — ${studentName.trim()}`
    : 'Alertia Status Summary';

  const lines: string[] = [
    header,
    'Never Miss an important Notification',
    `Generated: ${new Date().toLocaleString()}`,
    '',
    `Overview: ${stats.total} records (${stats.active} Active, ${stats.needsInfo} Needs Info, ${stats.paused} Paused, ${stats.archived} Archived)`,
    `High Priority Alerts: ${stats.highPriority}`,
    `Setup Readiness: ${stats.readinessPercent}% (${stats.checklistCompleted}/${stats.checklistTotal} checks completed)`,
  ];

  if (records.length > 0) {
    lines.push('', 'Notification Records:');
    records.forEach((rec, i) => {
      const done = rec.checklist.filter((c) => c.completed).length;
      const schedule = [rec.scheduledDate, rec.scheduledTime].filter(Boolean).join(' ');
      const reminder =
        rec.reminderEnabled && (rec.reminderDate || rec.reminderTime)
          ? ` | Reminder: ${[rec.reminderDate, rec.reminderTime].filter(Boolean).join(' ')}`
          : '';
      lines.push(
        `${i + 1}. ${rec.title} (${rec.category}) — ${getStatusLabel(rec.status)} | ${getPriorityLabel(rec.priority)}${schedule ? ` | ${schedule}` : ''}${reminder} | Checklist ${done}/${rec.checklist.length}`
      );
    });
  }

  return lines.join('\n');
}

export function buildRecordShareText(record: NotificationRecord): string {
  const done = record.checklist.filter((c) => c.completed).length;
  const missing = record.checklist.filter((c) => !c.completed).map((c) => `• ${c.label}`);

  const schedule = [record.scheduledDate, record.scheduledTime].filter(Boolean).join(' · ');
  const reminder =
    record.reminderEnabled && (record.reminderDate || record.reminderTime)
      ? [record.reminderDate, record.reminderTime].filter(Boolean).join(' · ')
      : null;

  const lines = [
    `Alertia Notification: ${record.title}`,
    ...(record.description?.trim() ? [`Description: ${record.description.trim()}`] : []),
    `Category: ${record.category} | Source: ${record.sourceApp}`,
    `Status: ${getStatusLabel(record.status)} | Priority: ${record.priority === 'high' ? 'Important' : getPriorityLabel(record.priority)}`,
    ...(schedule ? [`Date & Time: ${schedule}`] : []),
    ...(reminder ? [`Reminder: ${reminder}`] : []),
    `Delivery: ${getDeliveryLabel(record.deliveryMode)} | Quiet Hours: ${record.quietHours || 'Not set'}`,
    `Checklist Progress: ${done}/${record.checklist.length}`,
  ];

  if (missing.length > 0) {
    lines.push('', 'Information still needed:', ...missing);
  }
  if (record.notes.trim()) {
    lines.push('', `Notes: ${record.notes.trim()}`);
  }

  return lines.join('\n');
}

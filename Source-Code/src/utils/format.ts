import { DeliveryMode, RecordPriority, RecordStatus } from '../types';

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatFullDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusLabel(status: RecordStatus): string {
  switch (status) {
    case 'active':
      return 'Completed';
    case 'needs_info':
      return 'Pending';
    case 'paused':
      return 'Paused';
    case 'archived':
      return 'Archived';
  }
}

export function getPriorityLabel(priority: RecordPriority): string {
  switch (priority) {
    case 'high':
      return 'High';
    case 'normal':
      return 'Normal';
    case 'low':
      return 'Low';
  }
}

export function getDeliveryLabel(mode: DeliveryMode): string {
  switch (mode) {
    case 'instant':
      return 'Instant';
    case 'digest':
      return 'Digest';
    case 'scheduled':
      return 'Scheduled';
    case 'silent':
      return 'Silent';
  }
}

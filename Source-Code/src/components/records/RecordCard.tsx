import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { NotificationRecord } from '../../types';
import {
  formatRelativeTime,
  getDeliveryLabel,
  getPriorityLabel,
  getStatusLabel,
} from '../../utils/format';
import { Badge, BadgeTone } from '../common/Badge';
import { ProgressBar } from '../common/ProgressBar';

interface RecordCardProps {
  record: NotificationRecord;
  onPress: () => void;
}

export function RecordCard({ record, onPress }: RecordCardProps) {
  const { colors, scaleText } = useTheme();

  const statusTone: Record<NotificationRecord['status'], BadgeTone> = {
    active: 'success',
    needs_info: 'warning',
    paused: 'neutral',
    archived: 'neutral',
  };

  const priorityTone: Record<NotificationRecord['priority'], BadgeTone> = {
    high: 'danger',
    normal: 'blue',
    low: 'purple',
  };

  const doneCount = record.checklist.filter((c) => c.completed).length;
  const totalCount = record.checklist.length;
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 100;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor:
            record.status === 'needs_info' ? colors.warning : colors.border,
          shadowColor: colors.cardShadow,
          opacity: pressed ? 0.82 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: colors.indigoSoft }]}>
          <Ionicons name="notifications" size={20} color={colors.indigo} />
        </View>
        <View style={styles.titleWrap}>
          <Text
            style={[typography.heading, { color: colors.text, fontSize: scaleText(16) }]}
            numberOfLines={1}
          >
            {record.title}
          </Text>
          <Text
            style={[typography.caption, { color: colors.textMuted, fontSize: scaleText(13) }]}
            numberOfLines={1}
          >
            {record.sourceApp} · {record.category}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </View>

      <View style={styles.badgeRow}>
        <Badge label={getStatusLabel(record.status)} tone={statusTone[record.status]} />
        <Badge label={`${getPriorityLabel(record.priority)} priority`} tone={priorityTone[record.priority]} />
        <Badge label={getDeliveryLabel(record.deliveryMode)} tone="purple" />
      </View>

      {record.scheduledDate || record.scheduledTime ? (
        <View style={styles.scheduleRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.indigo} />
          <Text style={[typography.caption, { color: colors.indigo, fontWeight: '700' }]}>
            {[record.scheduledDate, record.scheduledTime].filter(Boolean).join(' · ')}
          </Text>
        </View>
      ) : null}

      {record.description?.trim() ? (
        <Text
          style={[typography.caption, { color: colors.textSecondary, fontSize: scaleText(13) }]}
          numberOfLines={2}
        >
          {record.description.trim()}
        </Text>
      ) : null}

      <View style={styles.progressSection}>
        <View style={styles.progressMeta}>
          <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '600' }]}>
            {doneCount === totalCount
              ? 'All info complete'
              : `${totalCount - doneCount} detail${totalCount - doneCount === 1 ? '' : 's'} needed`}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Updated {formatRelativeTime(record.updatedAt)}
          </Text>
        </View>
        <ProgressBar
          percent={percent}
          color={percent === 100 ? colors.success : colors.secondary}
          height={7}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressSection: {
    gap: 6,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

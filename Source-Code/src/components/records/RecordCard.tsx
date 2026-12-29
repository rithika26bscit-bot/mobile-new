import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryColors, getCategoryMeta } from '../../constants/categories';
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
  onEdit?: () => void;
  onDelete?: () => void;
  onToggleImportant?: () => void;
  onQuickToggleComplete?: () => void;
}

export function RecordCard({
  record,
  onPress,
  onEdit,
  onDelete,
  onToggleImportant,
  onQuickToggleComplete,
}: RecordCardProps) {
  const { colors, scaleText } = useTheme();
  const catMeta = getCategoryMeta(record.category);
  const catStyle = getCategoryColors(record.category, colors);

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

  const isCompleted = record.status === 'active';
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
          opacity: pressed ? 0.86 : 1,
        },
      ]}
    >
      {/* Colourful left accent stripe */}
      <View style={[styles.accentStripe, { backgroundColor: catStyle.stripe }]} />

      <View style={styles.inner}>
        {/* Header with category icon, title & chevron */}
        <View style={styles.topRow}>
          <View style={[styles.iconBox, { backgroundColor: catStyle.bg }]}>
            <Ionicons
              name={catMeta.icon}
              size={22}
              color={catStyle.fg}
            />
          </View>
          <View style={styles.titleWrap}>
            <Text
              style={[typography.heading, { color: colors.text, fontSize: scaleText(16) }]}
              numberOfLines={1}
            >
              {record.title}
            </Text>
            <Text
              style={[typography.caption, { color: colors.textMuted, fontSize: scaleText(12) }]}
              numberOfLines={1}
            >
              {record.category} · {record.sourceApp}
            </Text>
          </View>
          <Pressable
            onPress={
              onToggleImportant
                ? (e) => {
                    e.stopPropagation?.();
                    onToggleImportant();
                  }
                : undefined
            }
            disabled={!onToggleImportant}
            hitSlop={10}
            accessibilityLabel={
              record.priority === 'high'
                ? `Unmark ${record.title} as important`
                : `Mark ${record.title} as important`
            }
            style={[
              styles.starBtn,
              {
                backgroundColor:
                  record.priority === 'high' ? colors.warningSoft : colors.surfaceMuted,
              },
            ]}
          >
            <Ionicons
              name={record.priority === 'high' ? 'star' : 'star-outline'}
              size={18}
              color={record.priority === 'high' ? colors.warning : colors.textMuted}
            />
          </Pressable>
        </View>

        {/* Description preview */}
        {record.description?.trim() ? (
          <Text
            style={[typography.caption, { color: colors.textSecondary, fontSize: scaleText(13), lineHeight: 19 }]}
            numberOfLines={2}
          >
            {record.description.trim()}
          </Text>
        ) : null}

        {/* Scheduled Date & Time Pill */}
        {record.scheduledDate || record.scheduledTime ? (
          <View style={styles.scheduleWrap}>
            {record.scheduledDate ? (
              <View style={[styles.infoPill, { backgroundColor: colors.surfaceSky }]}>
                <Ionicons name="calendar-outline" size={13} color={colors.primary} />
                <Text style={[typography.caption, { color: colors.primaryDark, fontWeight: '700', fontSize: 12 }]}>
                  {record.scheduledDate}
                </Text>
              </View>
            ) : null}
            {record.scheduledTime ? (
              <View style={[styles.infoPill, { backgroundColor: colors.surfaceLavender }]}>
                <Ionicons name="time-outline" size={13} color={colors.secondary} />
                <Text style={[typography.caption, { color: colors.secondaryDark, fontWeight: '700', fontSize: 12 }]}>
                  {record.scheduledTime}
                </Text>
              </View>
            ) : null}
            {record.reminderEnabled && (record.reminderDate || record.reminderTime) ? (
              <View style={[styles.infoPill, { backgroundColor: colors.indigoSoft }]}>
                <Ionicons name="alarm-outline" size={13} color={colors.indigo} />
                <Text style={[typography.caption, { color: colors.indigo, fontWeight: '700', fontSize: 12 }]}>
                  Reminder · {[record.reminderDate, record.reminderTime].filter(Boolean).join(' ')}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Badges */}
        <View style={styles.badgeRow}>
          <Badge label={getStatusLabel(record.status)} tone={statusTone[record.status]} />
          <Badge label={`${getPriorityLabel(record.priority)}`} tone={priorityTone[record.priority]} />
          <Badge label={getDeliveryLabel(record.deliveryMode)} tone="indigo" />
        </View>

        {/* Checklist Progress */}
        <View style={styles.progressSection}>
          <View style={styles.progressMeta}>
            <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700', fontSize: 12 }]}>
              {doneCount === totalCount
                ? 'Checklist complete ✓'
                : `${totalCount - doneCount} detail${totalCount - doneCount === 1 ? '' : 's'} remaining`}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted, fontSize: 12 }]}>
              {formatRelativeTime(record.updatedAt)}
            </Text>
          </View>
          <ProgressBar
            percent={percent}
            color={percent === 100 ? colors.success : catStyle.stripe}
            height={7}
          />
        </View>

        {/* Action footer */}
        <View style={[styles.footerRow, { borderTopColor: colors.border }]}>
          <View style={styles.footerLeft}>
            {onQuickToggleComplete ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation?.();
                  onQuickToggleComplete();
                }}
                hitSlop={6}
                accessibilityLabel={
                  isCompleted ? 'Mark notification as Pending' : 'Mark notification as Completed'
                }
                style={[
                  styles.statusTogglePill,
                  {
                    backgroundColor: isCompleted ? colors.successSoft : colors.warningSoft,
                  },
                ]}
              >
                <Ionicons
                  name={isCompleted ? 'checkmark-circle' : 'time-outline'}
                  size={15}
                  color={isCompleted ? colors.success : colors.warning}
                />
                <Text
                  style={[
                    typography.caption,
                    { color: isCompleted ? colors.success : colors.warning, fontWeight: '800', fontSize: 12 },
                  ]}
                >
                  {isCompleted ? 'Completed' : 'Pending'}
                </Text>
              </Pressable>
            ) : null}

            {onEdit ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation?.();
                  onEdit();
                }}
                hitSlop={6}
                style={styles.footerAction}
              >
                <Ionicons name="create-outline" size={16} color={colors.indigo} />
                <Text style={[typography.caption, { color: colors.indigo, fontWeight: '700' }]}>
                  Edit
                </Text>
              </Pressable>
            ) : null}

            {onDelete ? (
              <Pressable
                onPress={(e) => {
                  e.stopPropagation?.();
                  onDelete();
                }}
                hitSlop={6}
                accessibilityLabel={`Delete ${record.title}`}
                style={styles.footerAction}
              >
                <Ionicons name="trash-outline" size={16} color={colors.danger} />
                <Text style={[typography.caption, { color: colors.danger, fontWeight: '700' }]}>
                  Delete
                </Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.footerAction}>
            <Text style={[typography.caption, { color: colors.secondary, fontWeight: '700' }]}>
              Details
            </Text>
            <Ionicons name="chevron-forward" size={15} color={colors.secondary} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.md + 2,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  accentStripe: {
    width: 6,
  },
  inner: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.sm + 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  starBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  progressSection: {
    gap: 6,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: spacing.sm + 2,
    marginTop: 2,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footerAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
});

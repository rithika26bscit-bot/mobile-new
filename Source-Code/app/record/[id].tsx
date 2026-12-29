import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Badge, BadgeTone } from '../../src/components/common/Badge';
import { Button } from '../../src/components/common/Button';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ProgressBar } from '../../src/components/common/ProgressBar';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SectionHeader } from '../../src/components/common/SectionHeader';
import { ChecklistRow } from '../../src/components/records/ChecklistRow';
import { UpdateLogItem } from '../../src/components/updates/UpdateLogItem';
import { getCategoryColors, getCategoryMeta } from '../../src/constants/categories';
import { RECORD_STATUSES } from '../../src/constants/defaults';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { shareTextReport } from '../../src/services/summaryExport';
import { RecordStatus } from '../../src/types';
import {
  formatFullDateTime,
  getDeliveryLabel,
  getPriorityLabel,
  getStatusLabel,
} from '../../src/utils/format';
import { buildRecordShareText } from '../../src/utils/summary';

export default function RecordDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors, scaleText } = useTheme();
  const {
    records,
    updates,
    changeRecordStatus,
    toggleImportant,
    updateReminder,
    toggleChecklistItem,
    addProgressNote,
    deleteRecord,
  } = useAlertia();

  const [newNote, setNewNote] = useState('');
  const record = records.find((item) => item.id === id);

  const [reminderEnabled, setReminderEnabled] = useState<boolean>(
    record?.reminderEnabled ?? false
  );
  const [reminderDate, setReminderDate] = useState<string>(
    record?.reminderDate || record?.scheduledDate || ''
  );
  const [reminderTime, setReminderTime] = useState<string>(
    record?.reminderTime || record?.scheduledTime || '09:00 AM'
  );

  useEffect(() => {
    if (!record) return;
    setReminderEnabled(record.reminderEnabled ?? false);
    setReminderDate(record.reminderDate || record.scheduledDate || '');
    setReminderTime(record.reminderTime || record.scheduledTime || '09:00 AM');
  }, [record?.id, record?.reminderEnabled, record?.reminderDate, record?.reminderTime]);

  if (!record) {
    return (
      <ScreenContainer edges={['bottom']}>
        <EmptyState
          icon="alert-circle-outline"
          title="Record not found"
          description="This notification record may have been removed."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const recordUpdates = updates.filter((u) => u.recordId === record.id);
  const doneCount = record.checklist.filter((c) => c.completed).length;
  const percent =
    record.checklist.length > 0
      ? Math.round((doneCount / record.checklist.length) * 100)
      : 100;

  const statusTone: Record<RecordStatus, BadgeTone> = {
    active: 'success',
    needs_info: 'warning',
    paused: 'neutral',
    archived: 'neutral',
  };

  const catMeta = getCategoryMeta(record.category);
  const catStyle = getCategoryColors(record.category, colors);
  const displayDescription =
    record.description?.trim() ||
    record.actionRequired?.trim() ||
    'No description added yet. Tap Edit Record below to add more details.';
  const displayDate = [record.scheduledDate, record.scheduledTime]
    .filter(Boolean)
    .join(' · ');

  const handleSaveNote = () => {
    if (!newNote.trim()) return;
    addProgressNote(record.id, newNote);
    setNewNote('');
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Notification?',
      `Are you sure you want to delete "${record.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const title = record.title;
            deleteRecord(record.id);
            router.back();
            Alert.alert('Deleted', `"${title}" has been removed from Alertia.`);
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer edges={['bottom']}>
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            shadowColor: colors.cardShadow,
          },
        ]}
      >
        <View style={[styles.heroStripe, { backgroundColor: catStyle.stripe }]} />
        <View style={styles.heroBody}>
          <View style={styles.detailHeaderTop}>
            <View style={[styles.categoryHeaderPill, { backgroundColor: catStyle.bg }]}>
              <Ionicons name={catMeta.icon} size={15} color={catStyle.fg} />
              <Text style={[typography.micro, { color: catStyle.fg }]}>
                {record.category.toUpperCase()}
              </Text>
            </View>
            <Pressable
              onPress={() => toggleImportant(record.id)}
              hitSlop={10}
              accessibilityLabel={
                record.priority === 'high'
                  ? 'Remove important star'
                  : 'Mark notification as important'
              }
              style={[
                styles.detailStarBtn,
                {
                  backgroundColor:
                    record.priority === 'high' ? colors.warningSoft : colors.surfaceMuted,
                  borderColor:
                    record.priority === 'high' ? colors.warning : colors.border,
                },
              ]}
            >
              <Ionicons
                name={record.priority === 'high' ? 'star' : 'star-outline'}
                size={20}
                color={record.priority === 'high' ? colors.warning : colors.textMuted}
              />
            </Pressable>
          </View>

          {/* Title */}
          <Text style={[typography.title, { color: colors.text, fontSize: scaleText(24) }]}>
            {record.title}
          </Text>

          {/* Description */}
          <Text
            style={[
              typography.body,
              {
                color: colors.textSecondary,
                fontSize: scaleText(15),
                lineHeight: 22,
              },
            ]}
          >
            {displayDescription}
          </Text>

          {/* Clear Metadata Grid: Date, Category, Status, Priority */}
          <View style={styles.metaGrid}>
            <View style={[styles.metaTile, { backgroundColor: colors.surfaceSky }]}>
              <View style={styles.metaTileHeader}>
                <Ionicons name="calendar-outline" size={14} color={colors.primary} />
                <Text style={[typography.micro, { color: colors.primaryDark }]}>DATE &amp; TIME</Text>
              </View>
              <Text
                style={[typography.bodyMedium, { color: colors.text, fontSize: scaleText(13) }]}
                numberOfLines={2}
              >
                {displayDate || 'Not set'}
              </Text>
            </View>

            <View style={[styles.metaTile, { backgroundColor: catStyle.bg }]}>
              <View style={styles.metaTileHeader}>
                <Ionicons name={catMeta.icon} size={14} color={catStyle.fg} />
                <Text style={[typography.micro, { color: catStyle.fg }]}>CATEGORY</Text>
              </View>
              <Text
                style={[typography.bodyMedium, { color: colors.text, fontSize: scaleText(13) }]}
                numberOfLines={1}
              >
                {record.category}
              </Text>
            </View>

            <View
              style={[
                styles.metaTile,
                {
                  backgroundColor:
                    record.status === 'active'
                      ? colors.successSoft
                      : record.status === 'needs_info'
                        ? colors.warningSoft
                        : colors.surfaceMuted,
                },
              ]}
            >
              <View style={styles.metaTileHeader}>
                <Ionicons
                  name={
                    record.status === 'active'
                      ? 'checkmark-circle-outline'
                      : 'time-outline'
                  }
                  size={14}
                  color={
                    record.status === 'active'
                      ? colors.success
                      : record.status === 'needs_info'
                        ? colors.warning
                        : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    typography.micro,
                    {
                      color:
                        record.status === 'active'
                          ? colors.success
                          : record.status === 'needs_info'
                            ? colors.warning
                            : colors.textSecondary,
                    },
                  ]}
                >
                  STATUS
                </Text>
              </View>
              <Text style={[typography.bodyMedium, { color: colors.text, fontSize: scaleText(13) }]}>
                {getStatusLabel(record.status)}
              </Text>
            </View>

            <View style={[styles.metaTile, { backgroundColor: colors.surfaceLavender }]}>
              <View style={styles.metaTileHeader}>
                <Ionicons name="sparkles-outline" size={14} color={colors.secondary} />
                <Text style={[typography.micro, { color: colors.secondaryDark }]}>PRIORITY</Text>
              </View>
              <Text style={[typography.bodyMedium, { color: colors.text, fontSize: scaleText(13) }]}>
                {record.priority === 'high' ? 'Important' : getPriorityLabel(record.priority)}
              </Text>
            </View>
          </View>

          <View style={[styles.badgeRow, { marginTop: spacing.xs }]}>
            <Badge label={getStatusLabel(record.status)} tone={statusTone[record.status]} />
            <Badge label={getDeliveryLabel(record.deliveryMode)} tone="purple" />
            <Badge label={record.sourceApp} tone="indigo" />
          </View>

          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Last updated {formatFullDateTime(record.updatedAt)}
          </Text>
        </View>
      </View>

      <SectionHeader title="Pending / Completed Status" />
      <View style={styles.toggleCardRow}>
        <Pressable
          onPress={() => changeRecordStatus(record.id, 'needs_info')}
          style={[
            styles.bigToggleBtn,
            {
              backgroundColor:
                record.status === 'needs_info' ? colors.warning : colors.surface,
              borderColor:
                record.status === 'needs_info' ? colors.warning : colors.border,
            },
          ]}
        >
          <Ionicons
            name="time-outline"
            size={20}
            color={record.status === 'needs_info' ? '#FFFFFF' : colors.warning}
          />
          <Text
            style={[
              typography.bodyMedium,
              {
                color: record.status === 'needs_info' ? '#FFFFFF' : colors.text,
                fontWeight: '800',
              },
            ]}
          >
            Pending
          </Text>
        </Pressable>

        <Pressable
          onPress={() => changeRecordStatus(record.id, 'active')}
          style={[
            styles.bigToggleBtn,
            {
              backgroundColor:
                record.status === 'active' ? colors.success : colors.surface,
              borderColor:
                record.status === 'active' ? colors.success : colors.border,
            },
          ]}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={20}
            color={record.status === 'active' ? '#FFFFFF' : colors.success}
          />
          <Text
            style={[
              typography.bodyMedium,
              {
                color: record.status === 'active' ? '#FFFFFF' : colors.text,
                fontWeight: '800',
              },
            ]}
          >
            Completed
          </Text>
        </Pressable>
      </View>

      <SectionHeader title="All Status Options" />
      <View style={styles.statusRow}>
        {RECORD_STATUSES.map((opt) => {
          const active = record.status === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => changeRecordStatus(record.id, opt.key)}
              style={[
                styles.statusPill,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: active ? '#FFFFFF' : colors.textSecondary, fontWeight: '700' },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <SectionHeader title={`Information Needed Checklist (${doneCount}/${record.checklist.length})`} />
      <View style={styles.progressWrap}>
        <ProgressBar
          percent={percent}
          color={percent === 100 ? colors.success : colors.secondary}
          height={9}
        />
      </View>
      {record.checklist.map((item) => (
        <ChecklistRow
          key={item.id}
          item={item}
          onToggle={() => toggleChecklistItem(record.id, item.id)}
        />
      ))}

      <SectionHeader title="Reminder" />
      <AppCard tone="lavender">
        <View style={styles.reminderHeader}>
          <View style={styles.reminderTitleWrap}>
            <Ionicons name="alarm-outline" size={20} color={colors.secondary} />
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyMedium, { color: colors.text, fontWeight: '700' }]}>
                {reminderEnabled ? 'Reminder Enabled' : 'No Reminder Set'}
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {reminderEnabled && (reminderDate || reminderTime)
                  ? `Scheduled for ${[reminderDate, reminderTime].filter(Boolean).join(' · ')}`
                  : 'Turn on to save a reminder date & time'}
              </Text>
            </View>
          </View>
          <Switch
            value={reminderEnabled}
            onValueChange={(enabled) => {
              setReminderEnabled(enabled);
              if (!enabled) {
                updateReminder(record.id, { enabled: false, date: '', time: '' });
              }
            }}
            trackColor={{ false: colors.borderStrong, true: colors.secondary }}
            thumbColor="#FFFFFF"
          />
        </View>

        {reminderEnabled ? (
          <View style={styles.reminderBody}>
            <View style={styles.reminderRow}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700' }]}>
                  Date
                </Text>
                <TextInput
                  value={reminderDate}
                  onChangeText={setReminderDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.noteInput,
                    { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700' }]}>
                  Time
                </Text>
                <TextInput
                  value={reminderTime}
                  onChangeText={setReminderTime}
                  placeholder="09:00 AM"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.noteInput,
                    { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                />
              </View>
            </View>
            <Button
              title="Save Reminder"
              icon="alarm-outline"
              variant="purple"
              size="sm"
              onPress={() => {
                if (!reminderDate.trim() || !reminderTime.trim()) {
                  Alert.alert('Date & Time Needed', 'Please enter both a reminder date and time.');
                  return;
                }
                updateReminder(record.id, {
                  enabled: true,
                  date: reminderDate,
                  time: reminderTime,
                });
                Alert.alert(
                  'Reminder Saved!',
                  `Alertia saved your reminder for ${reminderDate.trim()} at ${reminderTime.trim()}.`
                );
              }}
              style={styles.mtSm}
            />
          </View>
        ) : null}
      </AppCard>

      <SectionHeader title="Details" />
      <AppCard>
        {record.scheduledDate || record.scheduledTime ? (
          <>
            <View style={styles.detailBlock}>
              <Text style={[typography.caption, { color: colors.primary, fontWeight: '800' }]}>
                SCHEDULED DATE &amp; TIME
              </Text>
              <Text style={[typography.body, { color: colors.text }]}>
                {[record.scheduledDate, record.scheduledTime].filter(Boolean).join(' · ')}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
          </>
        ) : null}
        {record.description?.trim() ? (
          <>
            <View style={styles.detailBlock}>
              <Text style={[typography.caption, { color: colors.secondary, fontWeight: '800' }]}>
                DESCRIPTION
              </Text>
              <Text style={[typography.body, { color: colors.text }]}>
                {record.description.trim()}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
          </>
        ) : null}
        <View style={styles.detailBlock}>
          <Text style={[typography.caption, { color: colors.indigo, fontWeight: '800' }]}>
            QUIET HOURS
          </Text>
          <Text style={[typography.body, { color: colors.text }]}>
            {record.quietHours || 'Not specified yet'}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <View style={styles.detailBlock}>
          <Text style={[typography.caption, { color: colors.secondary, fontWeight: '800' }]}>
            ACTION REQUIRED WHEN NOTIFIED
          </Text>
          <Text style={[typography.body, { color: colors.text }]}>
            {record.actionRequired || 'No action step written yet — tap Edit to add one.'}
          </Text>
        </View>
        {record.notes.trim() ? (
          <>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.detailBlock}>
              <Text style={[typography.caption, { color: colors.textMuted, fontWeight: '800' }]}>
                NOTES
              </Text>
              <Text style={[typography.body, { color: colors.textSecondary }]}>
                {record.notes}
              </Text>
            </View>
          </>
        ) : null}
      </AppCard>

      <SectionHeader title="Add Progress Update Note" />
      <AppCard>
        <TextInput
          value={newNote}
          onChangeText={setNewNote}
          placeholder="e.g. Verified room change rules with CR"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.noteInput,
            {
              color: colors.text,
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.border,
            },
          ]}
        />
        <Button
          title="Log Update Note"
          icon="add-circle-outline"
          variant="purple"
          size="sm"
          disabled={!newNote.trim()}
          onPress={handleSaveNote}
          style={styles.mtSm}
        />
      </AppCard>

      <View style={styles.actionStack}>
        <Button
          title="Edit Record"
          icon="create-outline"
          variant="primary"
          fullWidth
          onPress={() =>
            router.push({ pathname: '/record/form', params: { id: record.id } })
          }
        />
        <Button
          title="Share Record Summary"
          icon="share-social-outline"
          variant="secondary"
          fullWidth
          onPress={() =>
            void shareTextReport(record.title, buildRecordShareText(record))
          }
        />
        <Button
          title="Delete Notification"
          icon="trash-outline"
          variant="danger"
          fullWidth
          onPress={handleDelete}
        />
      </View>

      {recordUpdates.length > 0 ? (
        <>
          <SectionHeader title="Record Update History" />
          {recordUpdates.map((entry) => (
            <UpdateLogItem key={entry.id} entry={entry} />
          ))}
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  detailHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  heroCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  heroStripe: {
    height: 6,
    width: '100%',
  },
  heroBody: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  categoryHeaderPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaTile: {
    width: '48%',
    flexGrow: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  metaTileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  detailStarBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  toggleCardRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  bigToggleBtn: {
    flex: 1,
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  reminderTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  reminderBody: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  reminderRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusPill: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.xs + 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  progressWrap: {
    marginBottom: spacing.md,
  },
  detailBlock: {
    gap: 4,
  },
  divider: {
    height: 1,
    marginVertical: spacing.md,
  },
  noteInput: {
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  mtSm: {
    marginTop: spacing.sm + 2,
    alignSelf: 'flex-start',
  },
  actionStack: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});

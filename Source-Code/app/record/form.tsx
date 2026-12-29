import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Button } from '../../src/components/common/Button';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { CATEGORY_LIST, getCategoryColors } from '../../src/constants/categories';
import {
  DELIVERY_MODES,
  PRIORITIES,
  RECORD_STATUSES,
} from '../../src/constants/defaults';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { DeliveryMode, RecordCategory, RecordPriority, RecordStatus } from '../../src/types';

function formatOffsetDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const DATE_QUICK_PICKS = [
  { label: 'Today', days: 0 },
  { label: 'Tomorrow', days: 1 },
  { label: '+3 Days', days: 3 },
  { label: 'Next Week', days: 7 },
];

const TIME_QUICK_PICKS = ['09:00 AM', '12:00 PM', '03:00 PM', '06:00 PM', '08:30 PM'];

export default function AddNotificationScreen() {
  const { id, date } = useLocalSearchParams<{ id?: string; date?: string }>();
  const router = useRouter();
  const { colors, scaleText } = useTheme();
  const { records, settings, addRecord, updateRecord } = useAlertia();

  const existing = id ? records.find((r) => r.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(
    existing?.description ?? existing?.actionRequired ?? ''
  );
  const [scheduledDate, setScheduledDate] = useState(
    existing?.scheduledDate ?? (date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : formatOffsetDate(0))
  );

  useEffect(() => {
    if (!existing && date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setScheduledDate(date);
    }
  }, [date, existing]);
  const [scheduledTime, setScheduledTime] = useState(
    existing?.scheduledTime ?? '09:00 AM'
  );
  const [category, setCategory] = useState<RecordCategory>(
    existing?.category ?? 'Education'
  );
  const [status, setStatus] = useState<RecordStatus>(
    existing?.status ?? 'active'
  );
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(
    existing?.reminderEnabled ?? false
  );
  const [reminderDate, setReminderDate] = useState<string>(
    existing?.reminderDate || existing?.scheduledDate || formatOffsetDate(0)
  );
  const [reminderTime, setReminderTime] = useState<string>(
    existing?.reminderTime || existing?.scheduledTime || '08:30 AM'
  );

  // Additional organizer settings (optional accordion)
  const [showAdvanced, setShowAdvanced] = useState(Boolean(existing));
  const [sourceApp, setSourceApp] = useState(existing?.sourceApp ?? '');
  const [priority, setPriority] = useState<RecordPriority>(
    existing?.priority ?? settings.defaultPriority
  );
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>(
    existing?.deliveryMode ?? 'instant'
  );
  const [quietHours, setQuietHours] = useState(
    existing?.quietHours ??
      `${settings.defaultQuietHoursStart} – ${settings.defaultQuietHoursEnd}`
  );
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [savedInfo, setSavedInfo] = useState<{
    id: string;
    title: string;
    isEdit: boolean;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    if (title.trim().length < 2) {
      Alert.alert('Title Required', 'Please enter a short, clear title for this notification.');
      return;
    }
    if (!scheduledDate.trim()) {
      Alert.alert('Date Required', 'Choose a quick date or enter a date (YYYY-MM-DD).');
      return;
    }
    if (!scheduledTime.trim()) {
      Alert.alert('Time Required', 'Choose a quick time or enter a time (e.g. 09:00 AM).');
      return;
    }

    const payload = {
      title,
      description,
      sourceApp: sourceApp.trim() || category,
      category,
      priority,
      deliveryMode,
      scheduledDate,
      scheduledTime,
      reminderEnabled,
      reminderDate: reminderEnabled ? reminderDate : '',
      reminderTime: reminderEnabled ? reminderTime : '',
      quietHours,
      actionRequired: description.trim() || existing?.actionRequired || '',
      notes,
      status: existing ? status : undefined,
    };

    setSaving(true);
    if (existing) {
      updateRecord(existing.id, payload);
      setSaving(false);
      setSavedInfo({ id: existing.id, title: title.trim(), isEdit: true });
      Alert.alert(
        'Saved Successfully!',
        `"${title.trim()}" has been updated and saved on your device.`,
        [
          {
            text: 'View Notification',
            onPress: () => router.back(),
          },
          { text: 'Stay Here', style: 'cancel' },
        ]
      );
    } else {
      const created = addRecord(payload);
      setSaving(false);
      setSavedInfo({ id: created.id, title: created.title, isEdit: false });
      Alert.alert(
        'Notification Saved!',
        `"${created.title}" has been stored successfully in Alertia.`,
        [
          {
            text: 'View All Saved',
            onPress: () => router.replace('/(tabs)/records'),
          },
          {
            text: 'View Details',
            onPress: () =>
              router.replace({ pathname: '/record/[id]', params: { id: created.id } }),
          },
          { text: 'Add Another', style: 'cancel' },
        ]
      );
    }
  };

  const handleResetForAnother = () => {
    setTitle('');
    setDescription('');
    setNotes('');
    setSavedInfo(null);
  };

  return (
    <ScreenContainer edges={['bottom']}>
      <Stack.Screen
        options={{ title: existing ? 'Edit Notification' : 'Add Notification' }}
      />

      <AppCard tone="lavender" style={styles.tipCard}>
        <Ionicons name="notifications-circle" size={22} color={colors.secondary} />
        <Text style={[typography.caption, { color: colors.text, flex: 1, fontSize: scaleText(13) }]}>
          Add the title, description, date, time, and category below so Alertia can keep every important alert organized.
        </Text>
      </AppCard>

      {/* 1. Title */}
      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Title *
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          A short name you&apos;ll recognize quickly
        </Text>
        <View
          style={[
            styles.inputWrap,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="text-outline" size={18} color={colors.primary} />
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Internal Exam Submission"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { color: colors.text, fontSize: scaleText(15) }]}
          />
        </View>
      </View>

      {/* 2. Description */}
      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Description
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Explain what the alert is about and what action is needed
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          placeholder="e.g. Upload final lab PDF to Google Classroom before deadline..."
          placeholderTextColor={colors.textMuted}
          style={[
            styles.textArea,
            {
              color: colors.text,
              backgroundColor: colors.surface,
              borderColor: colors.border,
              fontSize: scaleText(15),
            },
          ]}
        />
      </View>

      {/* 3. Date */}
      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Date *
        </Text>
        <View
          style={[
            styles.inputWrap,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="calendar-outline" size={18} color={colors.indigo} />
          <TextInput
            value={scheduledDate}
            onChangeText={setScheduledDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { color: colors.text, fontSize: scaleText(15) }]}
          />
        </View>
        <View style={styles.chipWrap}>
          {DATE_QUICK_PICKS.map((pick) => {
            const value = formatOffsetDate(pick.days);
            const active = scheduledDate === value;
            return (
              <Pressable
                key={pick.label}
                onPress={() => setScheduledDate(value)}
                style={[
                  styles.smallChip,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surface,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.primaryDark : colors.textSecondary, fontWeight: '700' },
                  ]}
                >
                  {pick.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 4. Time */}
      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Time *
        </Text>
        <View
          style={[
            styles.inputWrap,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="time-outline" size={18} color={colors.secondary} />
          <TextInput
            value={scheduledTime}
            onChangeText={setScheduledTime}
            placeholder="e.g. 09:00 AM"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { color: colors.text, fontSize: scaleText(15) }]}
          />
        </View>
        <View style={styles.chipWrap}>
          {TIME_QUICK_PICKS.map((t) => {
            const active = scheduledTime === t;
            return (
              <Pressable
                key={t}
                onPress={() => setScheduledTime(t)}
                style={[
                  styles.smallChip,
                  {
                    backgroundColor: active ? colors.secondarySoft : colors.surface,
                    borderColor: active ? colors.secondary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.secondary : colors.textSecondary, fontWeight: '700' },
                  ]}
                >
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* 5. Category */}
      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Category *
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Group this alert under the area it belongs to
        </Text>
        <View style={styles.chipWrap}>
          {CATEGORY_LIST.map((cat) => {
            const active = category === cat.key;
            const tone = getCategoryColors(cat.key, colors);
            return (
              <Pressable
                key={cat.key}
                onPress={() => setCategory(cat.key)}
                style={[
                  styles.chip,
                  styles.catChip,
                  {
                    backgroundColor: active ? tone.stripe : colors.surface,
                    borderColor: active ? tone.stripe : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={cat.icon}
                  size={15}
                  color={active ? '#FFFFFF' : tone.fg}
                />
                <Text
                  style={[
                    typography.caption,
                    { color: active ? '#FFFFFF' : colors.text, fontWeight: '700' },
                  ]}
                >
                  {cat.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Status selector when editing an existing notification */}
      {existing ? (
        <View style={styles.field}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>
            Status
          </Text>
          <View style={styles.chipWrap}>
            {RECORD_STATUSES.map((opt) => {
              const active = status === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => setStatus(opt.key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.secondary : colors.surface,
                      borderColor: active ? colors.secondary : colors.border,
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
        </View>
      ) : null}

      {/* Reminder Option with Date & Time */}
      <AppCard tone="sky" style={styles.reminderCard}>
        <View style={styles.reminderHeader}>
          <View style={[styles.reminderIcon, { backgroundColor: colors.indigoSoft }]}>
            <Ionicons name="alarm-outline" size={20} color={colors.indigo} />
          </View>
          <View style={styles.reminderCopy}>
            <Text style={[typography.bodyMedium, { color: colors.text, fontWeight: '700' }]}>
              Set Reminder
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Choose a reminder date &amp; time for this notification
            </Text>
          </View>
          <Switch
            value={reminderEnabled}
            onValueChange={(enabled) => {
              setReminderEnabled(enabled);
              if (enabled && !reminderDate.trim()) {
                setReminderDate(scheduledDate || formatOffsetDate(0));
              }
              if (enabled && !reminderTime.trim()) {
                setReminderTime(scheduledTime || '08:30 AM');
              }
            }}
            trackColor={{ false: colors.borderStrong, true: colors.secondary }}
            thumbColor="#FFFFFF"
          />
        </View>

        {reminderEnabled ? (
          <View style={styles.reminderFields}>
            <View style={styles.fieldCompact}>
              <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
                Reminder Date
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Ionicons name="calendar-outline" size={17} color={colors.primary} />
                <TextInput
                  value={reminderDate}
                  onChangeText={setReminderDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.text, fontSize: scaleText(14) }]}
                />
              </View>
              <View style={styles.chipWrap}>
                <Pressable
                  onPress={() => setReminderDate(scheduledDate)}
                  style={[
                    styles.smallChip,
                    {
                      backgroundColor:
                        reminderDate === scheduledDate ? colors.primarySoft : colors.surface,
                      borderColor:
                        reminderDate === scheduledDate ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      { color: colors.primaryDark, fontWeight: '700', fontSize: 12 },
                    ]}
                  >
                    Same as Date
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setReminderDate(formatOffsetDate(0))}
                  style={[
                    styles.smallChip,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700', fontSize: 12 }]}>
                    Today
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setReminderDate(formatOffsetDate(1))}
                  style={[
                    styles.smallChip,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700', fontSize: 12 }]}>
                    Tomorrow
                  </Text>
                </Pressable>
              </View>
            </View>

            <View style={styles.fieldCompact}>
              <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
                Reminder Time
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Ionicons name="time-outline" size={17} color={colors.secondary} />
                <TextInput
                  value={reminderTime}
                  onChangeText={setReminderTime}
                  placeholder="e.g. 08:30 AM"
                  placeholderTextColor={colors.textMuted}
                  style={[styles.input, { color: colors.text, fontSize: scaleText(14) }]}
                />
              </View>
              <View style={styles.chipWrap}>
                {['08:00 AM', '10:00 AM', '05:00 PM', '08:00 PM'].map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => setReminderTime(t)}
                    style={[
                      styles.smallChip,
                      {
                        backgroundColor: reminderTime === t ? colors.secondarySoft : colors.surface,
                        borderColor: reminderTime === t ? colors.secondary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: reminderTime === t ? colors.secondary : colors.textSecondary,
                          fontWeight: '700',
                          fontSize: 12,
                        },
                      ]}
                    >
                      {t}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        ) : null}
      </AppCard>

      {/* Optional Advanced Organizer Settings */}
      <Pressable
        onPress={() => setShowAdvanced((prev) => !prev)}
        style={[
          styles.advancedToggle,
          { backgroundColor: colors.surfaceSky, borderColor: colors.borderStrong },
        ]}
      >
        <Ionicons name="options-outline" size={18} color={colors.primary} />
        <Text style={[typography.bodyMedium, { color: colors.primaryDark, flex: 1 }]}>
          Organizer Options (Source, Priority, Delivery)
        </Text>
        <Ionicons
          name={showAdvanced ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.primary}
        />
      </Pressable>

      {showAdvanced ? (
        <View style={styles.advancedBox}>
          <View style={styles.fieldCompact}>
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Source App / Portal
            </Text>
            <TextInput
              value={sourceApp}
              onChangeText={setSourceApp}
              placeholder="e.g. Google Classroom, WhatsApp"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.plainInput,
                { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            />
          </View>

          <View style={styles.fieldCompact}>
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Priority Level
            </Text>
            <View style={styles.optionRow}>
              {PRIORITIES.map((opt) => {
                const active = priority === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setPriority(opt.key)}
                    style={[
                      styles.optionCard,
                      {
                        backgroundColor: active ? colors.secondarySoft : colors.surface,
                        borderColor: active ? colors.secondary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: active ? colors.secondary : colors.text, fontWeight: '800' },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.fieldCompact}>
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Delivery Mode
            </Text>
            <View style={styles.chipWrap}>
              {DELIVERY_MODES.map((opt) => {
                const active = deliveryMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => setDeliveryMode(opt.key)}
                    style={[
                      styles.modeCard,
                      {
                        backgroundColor: active ? colors.primarySoft : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: active ? colors.primaryDark : colors.text, fontWeight: '800' },
                      ]}
                    >
                      {opt.label}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textMuted, fontSize: 11 }]}>
                      {opt.hint}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.fieldCompact}>
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Quiet Hours
            </Text>
            <TextInput
              value={quietHours}
              onChangeText={setQuietHours}
              placeholder="e.g. 22:00 – 07:00"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.plainInput,
                { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            />
          </View>

          <View style={styles.fieldCompact}>
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Extra Notes (Optional)
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={2}
              textAlignVertical="top"
              placeholder="Optional reminders..."
              placeholderTextColor={colors.textMuted}
              style={[
                styles.notesArea,
                { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            />
          </View>
        </View>
      ) : null}

      {savedInfo ? (
        <View
          style={[
            styles.successBanner,
            { backgroundColor: colors.successSoft, borderColor: colors.success },
          ]}
        >
          <View style={styles.successHeader}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <View style={styles.successCopy}>
              <Text style={[typography.bodyMedium, { color: colors.success, fontWeight: '800' }]}>
                {savedInfo.isEdit ? 'Changes Saved Successfully!' : 'Notification Saved Successfully!'}
              </Text>
              <Text style={[typography.caption, { color: colors.text }]}>
                &quot;{savedInfo.title}&quot; is safely stored on your device.
              </Text>
            </View>
          </View>
          <View style={styles.successActions}>
            <Button
              title="View All Saved"
              variant="primary"
              size="sm"
              onPress={() => router.replace('/(tabs)/records')}
              style={styles.flexBtn}
            />
            {!savedInfo.isEdit ? (
              <Button
                title="Add Another"
                variant="outline"
                size="sm"
                onPress={handleResetForAnother}
                style={styles.flexBtn}
              />
            ) : (
              <Button
                title="Done"
                variant="outline"
                size="sm"
                onPress={() => router.back()}
                style={styles.flexBtn}
              />
            )}
          </View>
        </View>
      ) : null}

      <View style={styles.footer}>
        <Button
          title="Cancel"
          variant="outline"
          onPress={() => router.back()}
          style={styles.flexBtn}
        />
        <Button
          title={existing ? 'Save Changes' : 'Save Notification'}
          icon="save-outline"
          variant="primary"
          loading={saving}
          onPress={handleSave}
          style={styles.flexBtn}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tipCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  field: {
    marginTop: spacing.lg,
    gap: 6,
  },
  fieldCompact: {
    gap: 6,
  },
  label: {
    fontWeight: '700',
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md + 2,
    gap: spacing.sm + 2,
  },
  input: {
    flex: 1,
    height: '100%',
  },
  plainInput: {
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  textArea: {
    minHeight: 92,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
  },
  notesArea: {
    minHeight: 72,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    fontSize: 14,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: 2,
  },
  chip: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.xs + 4,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  advancedToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.md,
    marginTop: spacing.xl,
  },
  reminderCard: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  reminderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  reminderIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderCopy: {
    flex: 1,
    gap: 1,
  },
  reminderFields: {
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  advancedBox: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  optionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  optionCard: {
    flex: 1,
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeCard: {
    width: '48%',
    flexGrow: 1,
    borderRadius: radius.md,
    borderWidth: 1.5,
    padding: spacing.md,
    gap: 2,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
  successBanner: {
    borderRadius: radius.lg,
    borderWidth: 1.5,
    padding: spacing.lg,
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm + 2,
  },
  successCopy: {
    flex: 1,
    gap: 2,
  },
  successActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
});

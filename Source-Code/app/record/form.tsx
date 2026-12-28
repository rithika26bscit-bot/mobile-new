import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Button } from '../../src/components/common/Button';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import {
  CATEGORIES,
  DELIVERY_MODES,
  PRIORITIES,
} from '../../src/constants/defaults';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { DeliveryMode, RecordCategory, RecordPriority } from '../../src/types';

export default function RecordFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { records, settings, addRecord, updateRecord } = useAlertia();

  const existing = id ? records.find((r) => r.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [sourceApp, setSourceApp] = useState(existing?.sourceApp ?? '');
  const [category, setCategory] = useState<RecordCategory>(existing?.category ?? 'Classes');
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
  const [actionRequired, setActionRequired] = useState(existing?.actionRequired ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');

  const handleSave = () => {
    if (title.trim().length < 2) {
      Alert.alert('Title Needed', 'Give this notification record a short, clear name.');
      return;
    }
    if (sourceApp.trim().length < 2) {
      Alert.alert('Source App Needed', 'Tell Alertia which app or portal sends this alert.');
      return;
    }

    const payload = {
      title,
      sourceApp,
      category,
      priority,
      deliveryMode,
      quietHours,
      actionRequired,
      notes,
    };

    if (existing) {
      updateRecord(existing.id, payload);
      router.back();
    } else {
      const created = addRecord(payload);
      router.replace({ pathname: '/record/[id]', params: { id: created.id } });
    }
  };

  return (
    <ScreenContainer edges={['bottom']}>
      <AppCard tone="lavender" style={styles.tipCard}>
        <Ionicons name="information-circle" size={20} color={colors.secondary} />
        <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
          Every field includes a short hint so you always know what information is needed. Missing optional details simply mark the record as &quot;Needs Info&quot; until you update it later.
        </Text>
      </AppCard>

      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Record Title *
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Short label you&apos;ll recognize fast (e.g. &quot;Lab Submissions&quot;)
        </Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Exam Timetable Alerts"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />
      </View>

      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Source App or Portal *
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Which app or website sends this notification?
        </Text>
        <TextInput
          value={sourceApp}
          onChangeText={setSourceApp}
          placeholder="e.g. Google Classroom, WhatsApp, Bank App"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />
      </View>

      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>Category</Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setCategory(cat)}
                style={[
                  styles.chip,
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
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>Priority Level</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Choose High only for urgent deadlines or critical updates.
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
                    typography.bodyMedium,
                    { color: active ? colors.secondary : colors.text, fontWeight: '700' },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>Delivery Mode</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          How should this alert reach you?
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

      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>Quiet Hours</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Example: &quot;22:00 – 07:00&quot; or &quot;Never mute&quot;
        </Text>
        <TextInput
          value={quietHours}
          onChangeText={setQuietHours}
          placeholder="e.g. 22:00 – 07:00"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />
      </View>

      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Action Required When Notified
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Write the simple next step to take when you see this alert.
        </Text>
        <TextInput
          value={actionRequired}
          onChangeText={setActionRequired}
          placeholder="e.g. Check submission link and update planner"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />
      </View>

      <View style={styles.field}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Extra Notes (Optional)
        </Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          placeholder="Any reminders, contacts, or context..."
          placeholderTextColor={colors.textMuted}
          style={[
            styles.textArea,
            { color: colors.text, backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        />
      </View>

      <View style={styles.footer}>
        <Button title="Cancel" variant="outline" onPress={() => router.back()} style={styles.flexBtn} />
        <Button
          title={existing ? 'Save Changes' : 'Create Record'}
          icon="checkmark"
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
    marginBottom: spacing.md,
  },
  field: {
    marginTop: spacing.lg,
    gap: 6,
  },
  input: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md + 2,
    fontSize: 15,
  },
  textArea: {
    minHeight: 90,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    fontSize: 15,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  optionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  optionCard: {
    flex: 1,
    height: 44,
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
  flexBtn: {
    flex: 1,
  },
});

import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Button } from '../../src/components/common/Button';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SectionHeader } from '../../src/components/common/SectionHeader';
import { TimerDisplay } from '../../src/components/timer/TimerDisplay';
import { TIMER_PRESETS_MINUTES } from '../../src/constants/defaults';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';

const ACTIVITY_SUGGESTIONS = ['Evening Walk', 'Commute Home', 'Taxi Ride', 'Solo Errand'];

export default function TimerScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    timer,
    startSafetyTimer,
    pauseSafetyTimer,
    resumeSafetyTimer,
    extendSafetyTimer,
    completeSafetyTimer,
    cancelSafetyTimer,
    triggerHaptic,
  } = useAlertia();

  const [selectedMinutes, setSelectedMinutes] = useState<number>(15);
  const [customMinutes, setCustomMinutes] = useState<string>('');
  const [label, setLabel] = useState<string>('Evening Walk');

  const handleStart = () => {
    const parsedCustom = Number(customMinutes);
    const minutes = customMinutes.trim().length > 0 ? parsedCustom : selectedMinutes;
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 480) {
      Alert.alert('Invalid Duration', 'Enter a duration between 1 and 480 minutes.');
      return;
    }
    triggerHaptic('medium');
    startSafetyTimer(minutes, label);
  };

  const handleCancel = () => {
    Alert.alert('Cancel Safety Timer?', 'Your active check-in countdown will be stopped.', [
      { text: 'Keep Running', style: 'cancel' },
      {
        text: 'Cancel Timer',
        style: 'destructive',
        onPress: () => {
          triggerHaptic('warning');
          cancelSafetyTimer();
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <Text style={[typography.display, { color: colors.text }]}>Safety Timer</Text>
      <Text style={[typography.body, { color: colors.textMuted, marginTop: 4 }]}>
        Set a check-in countdown. If it reaches zero before you confirm you&apos;re safe, Alertia opens the SOS screen.
      </Text>

      {timer.isActive ? (
        <View style={styles.activeWrap}>
          <TimerDisplay
            label={timer.label}
            remainingSeconds={timer.remainingSeconds}
            durationSeconds={timer.durationSeconds}
            isPaused={timer.isPaused}
            isExpired={timer.remainingSeconds === 0}
          />

          <Button
            title="I Am Safe — Complete Check-In"
            icon="checkmark-circle"
            variant="success"
            size="lg"
            fullWidth
            onPress={() => {
              triggerHaptic('success');
              completeSafetyTimer();
              Alert.alert('Safe Check-In Recorded', 'Your safety timer has been completed.');
            }}
            style={styles.mt}
          />

          <View style={styles.rowBtns}>
            <Button
              title={timer.isPaused ? 'Resume' : 'Pause'}
              icon={timer.isPaused ? 'play' : 'pause'}
              variant="secondary"
              onPress={() => {
                triggerHaptic('light');
                if (timer.isPaused) {
                  resumeSafetyTimer();
                } else {
                  pauseSafetyTimer();
                }
              }}
              style={styles.flexBtn}
            />
            <Button
              title="+5 Min"
              icon="add-circle-outline"
              variant="outline"
              onPress={() => {
                triggerHaptic('light');
                extendSafetyTimer(5);
              }}
              style={styles.flexBtn}
            />
          </View>

          <View style={styles.rowBtns}>
            <Button
              title="Trigger SOS"
              icon="warning-outline"
              variant="danger"
              onPress={() => router.push('/sos-active')}
              style={styles.flexBtn}
            />
            <Button
              title="Cancel"
              variant="ghost"
              onPress={handleCancel}
              style={styles.flexBtn}
            />
          </View>
        </View>
      ) : (
        <View style={styles.setupWrap}>
          <SectionHeader title="Choose Duration" />
          <View style={styles.presetGrid}>
            {TIMER_PRESETS_MINUTES.map((mins) => {
              const isSelected = customMinutes.trim() === '' && selectedMinutes === mins;
              return (
                <Pressable
                  key={mins}
                  onPress={() => {
                    triggerHaptic('light');
                    setCustomMinutes('');
                    setSelectedMinutes(mins);
                  }}
                  style={[
                    styles.presetCard,
                    {
                      backgroundColor: isSelected ? colors.primarySoft : colors.surface,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.title,
                      { color: isSelected ? colors.primary : colors.text },
                    ]}
                  >
                    {mins}
                  </Text>
                  <Text
                    style={[
                      typography.caption,
                      { color: isSelected ? colors.primary : colors.textMuted },
                    ]}
                  >
                    min
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <AppCard style={styles.formCard}>
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Custom Minutes (Optional)
            </Text>
            <TextInput
              value={customMinutes}
              onChangeText={setCustomMinutes}
              placeholder="e.g. 45"
              placeholderTextColor={colors.textMuted}
              keyboardType="number-pad"
              maxLength={3}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                },
              ]}
            />

            <Text style={[typography.caption, styles.label, { color: colors.textSecondary, marginTop: spacing.lg }]}>
              Activity Label
            </Text>
            <TextInput
              value={label}
              onChangeText={setLabel}
              placeholder="What are you doing?"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                },
              ]}
            />

            <View style={styles.suggestions}>
              {ACTIVITY_SUGGESTIONS.map((item) => {
                const selected = label === item;
                return (
                  <Pressable
                    key={item}
                    onPress={() => setLabel(item)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected ? colors.infoSoft : colors.surfaceMuted,
                        borderColor: selected ? colors.info : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: selected ? colors.info : colors.textSecondary, fontWeight: '600' },
                      ]}
                    >
                      {item}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </AppCard>

          <Button
            title="Start Safety Timer"
            icon="play"
            size="lg"
            fullWidth
            onPress={handleStart}
            style={styles.mt}
          />

          <View style={[styles.infoNote, { backgroundColor: colors.surfaceMuted }]}>
            <Ionicons name="information-circle-outline" size={18} color={colors.textSecondary} />
            <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
              Keep Alertia open or active in memory for accurate countdown alerts. When time expires, vibration and the SOS screen trigger automatically.
            </Text>
          </View>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  activeWrap: {
    marginTop: spacing.xl,
  },
  setupWrap: {
    marginTop: spacing.sm,
  },
  presetGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  presetCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    marginTop: spacing.lg,
  },
  label: {
    fontWeight: '700',
    marginBottom: spacing.xs + 2,
  },
  input: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md + 2,
    fontSize: 15,
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  mt: {
    marginTop: spacing.xl,
  },
  rowBtns: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  flexBtn: {
    flex: 1,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.lg,
  },
});

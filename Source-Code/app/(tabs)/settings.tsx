import React from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Button } from '../../src/components/common/Button';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SectionHeader } from '../../src/components/common/SectionHeader';
import { DEFAULT_EMERGENCY_MESSAGE, REGION_PRESETS } from '../../src/constants/defaults';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { ThemePreference } from '../../src/types';

const THEME_OPTIONS: { key: ThemePreference; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
];

const COUNTDOWN_OPTIONS: (0 | 3 | 5 | 10)[] = [0, 3, 5, 10];

export default function SettingsScreen() {
  const { colors } = useTheme();
  const {
    settings,
    updateSettings,
    updateProfile,
    loadSampleData,
    resetAllData,
    triggerHaptic,
  } = useAlertia();

  const handleLoadSamples = () => {
    Alert.alert(
      'Load Sample Data?',
      'This replaces your current contacts and history with sample demo entries so you can preview Alertia quickly.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Load Demo Data',
          onPress: () => {
            loadSampleData();
            triggerHaptic('success');
          },
        },
      ]
    );
  };

  const handleReset = () => {
    Alert.alert(
      'Reset All Local Data?',
      'This permanently clears all saved contacts, alert history, profile info, and settings on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset Everything',
          style: 'destructive',
          onPress: () => {
            void resetAllData();
            triggerHaptic('warning');
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <Text style={[typography.display, { color: colors.text }]}>Settings</Text>
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>
        Customize SOS behavior, emergency region, profile, and appearance
      </Text>

      <SectionHeader title="Appearance" />
      <AppCard>
        <View style={styles.segmentRow}>
          {THEME_OPTIONS.map((opt) => {
            const active = settings.theme === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  triggerHaptic('light');
                  updateSettings({ theme: opt.key });
                }}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceMuted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={opt.icon}
                  size={16}
                  color={active ? '#FFFFFF' : colors.textSecondary}
                />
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
      </AppCard>

      <SectionHeader title="SOS Behavior" />
      <AppCard>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          Countdown Before Alert
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: 2 }]}>
          Gives you time to cancel accidental SOS taps
        </Text>
        <View style={[styles.segmentRow, { marginTop: spacing.md }]}>
          {COUNTDOWN_OPTIONS.map((sec) => {
            const active = settings.sosCountdownSeconds === sec;
            return (
              <Pressable
                key={sec}
                onPress={() => {
                  triggerHaptic('light');
                  updateSettings({ sosCountdownSeconds: sec });
                }}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surfaceMuted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.primary : colors.textSecondary, fontWeight: '700' },
                  ]}
                >
                  {sec === 0 ? 'Instant' : `${sec}s`}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
          <View style={styles.switchCopy}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Attach GPS Location</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Include coordinates &amp; Google Maps link in messages
            </Text>
          </View>
          <Switch
            value={settings.includeLocation}
            onValueChange={(value) => updateSettings({ includeLocation: value })}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
          <View style={styles.switchCopy}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Haptic Feedback</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Subtle touch feedback for key actions
            </Text>
          </View>
          <Switch
            value={settings.hapticsEnabled}
            onValueChange={(value) => updateSettings({ hapticsEnabled: value })}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
          <View style={styles.switchCopy}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Alert Vibration</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Strong pulse pattern during countdown and expiry
            </Text>
          </View>
          <Switch
            value={settings.vibrationPatternEnabled}
            onValueChange={(value) => updateSettings({ vibrationPatternEnabled: value })}
            trackColor={{ false: colors.borderStrong, true: colors.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </AppCard>

      <SectionHeader title="Emergency Region" />
      <AppCard style={styles.listCard}>
        {REGION_PRESETS.map((preset, idx) => {
          const selected = settings.regionId === preset.id;
          return (
            <Pressable
              key={preset.id}
              onPress={() => {
                triggerHaptic('light');
                updateSettings({ regionId: preset.id });
              }}
              style={[
                styles.regionRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
              ]}
            >
              <View style={styles.switchCopy}>
                <Text style={[typography.bodyMedium, { color: colors.text }]}>{preset.name}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  Primary hotline: {preset.primaryNumber}
                </Text>
              </View>
              <Ionicons
                name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={selected ? colors.primary : colors.textMuted}
              />
            </Pressable>
          );
        })}
      </AppCard>

      <SectionHeader title="Emergency Message Template" />
      <AppCard>
        <TextInput
          value={settings.customMessage}
          onChangeText={(text) => updateSettings({ customMessage: text })}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          placeholder="Write your default SOS message..."
          placeholderTextColor={colors.textMuted}
          style={[
            styles.textArea,
            {
              color: colors.text,
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.border,
            },
          ]}
        />
        <Button
          title="Restore Default Message"
          variant="ghost"
          size="sm"
          onPress={() => updateSettings({ customMessage: DEFAULT_EMERGENCY_MESSAGE })}
          style={styles.resetMsgBtn}
        />
      </AppCard>

      <SectionHeader title="Your Medical & Safety Card" />
      <AppCard>
        <Text style={[typography.caption, styles.inputLabel, { color: colors.textSecondary }]}>
          Your Name
        </Text>
        <TextInput
          value={settings.profile.name}
          onChangeText={(name) => updateProfile({ name })}
          placeholder="Optional — shown in SOS message"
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

        <Text style={[typography.caption, styles.inputLabel, { color: colors.textSecondary, marginTop: spacing.md }]}>
          Blood Group
        </Text>
        <TextInput
          value={settings.profile.bloodGroup}
          onChangeText={(bloodGroup) => updateProfile({ bloodGroup })}
          placeholder="e.g. O+, A-, B+"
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

        <Text style={[typography.caption, styles.inputLabel, { color: colors.textSecondary, marginTop: spacing.md }]}>
          Allergies / Medical Notes
        </Text>
        <TextInput
          value={settings.profile.medicalNotes}
          onChangeText={(medicalNotes) => updateProfile({ medicalNotes })}
          placeholder="Optional — included in emergency SMS"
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
      </AppCard>

      <SectionHeader title="Data Management" />
      <AppCard>
        <Button
          title="Load Demo Contacts & History"
          icon="sparkles-outline"
          variant="secondary"
          fullWidth
          onPress={handleLoadSamples}
        />
        <Button
          title="Reset All Local Data"
          icon="trash-outline"
          variant="danger"
          fullWidth
          onPress={handleReset}
          style={styles.mt}
        />
      </AppCard>

      <View style={styles.about}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>Alertia v1.0.0</Text>
        <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center' }]}>
          Offline-first personal safety app built with React Native &amp; Expo. All data stays privately on your Android device.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  segmentRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: spacing.md,
    marginTop: spacing.md,
    gap: spacing.md,
  },
  switchCopy: {
    flex: 1,
    gap: 2,
  },
  listCard: {
    padding: 0,
    overflow: 'hidden',
  },
  regionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
  },
  textArea: {
    minHeight: 96,
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    fontSize: 15,
  },
  resetMsgBtn: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
  },
  inputLabel: {
    fontWeight: '700',
    marginBottom: spacing.xs + 2,
  },
  input: {
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md + 2,
    fontSize: 15,
  },
  mt: {
    marginTop: spacing.md,
  },
  about: {
    alignItems: 'center',
    marginTop: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
});

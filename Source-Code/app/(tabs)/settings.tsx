import React from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Button } from '../../src/components/common/Button';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SectionHeader } from '../../src/components/common/SectionHeader';
import { PRIORITIES } from '../../src/constants/defaults';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { shareTextReport } from '../../src/services/summaryExport';
import { ThemePreference } from '../../src/types';
import { buildSummaryReportText } from '../../src/utils/summary';

const THEME_OPTIONS: {
  key: ThemePreference;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'light', label: 'Light', icon: 'sunny-outline' },
  { key: 'dark', label: 'Dark', icon: 'moon-outline' },
  { key: 'system', label: 'System', icon: 'phone-portrait-outline' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, scaleText } = useTheme();
  const {
    records,
    dbStatus,
    settings,
    updateSettings,
    logout,
    resetWelcome,
    loadSampleData,
    verifyDatabasePersistence,
    resetAllData,
  } = useAlertia();

  const handleCheckDatabase = async () => {
    const persistedCount = await verifyDatabasePersistence();
    Alert.alert(
      'Database Verified',
      `${persistedCount} notification ${persistedCount === 1 ? 'record is' : 'records are'} permanently stored in ${dbStatus.dbName} and will remain after restarting Alertia.`
    );
  };

  const handleReplayWelcome = () => {
    resetWelcome();
    router.replace('/welcome');
  };

  const handleOpenLogin = () => {
    router.push('/login');
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out?', 'Your records stay saved offline on this device.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        onPress: () => {
          logout();
          router.replace('/login');
        },
      },
    ]);
  };

  const handleShareReport = () => {
    const text = buildSummaryReportText(records, settings.studentName);
    void shareTextReport('Alertia Status Summary', text);
  };

  const handleLoadSamples = () => {
    Alert.alert(
      'Load Student Demo Records?',
      'This replaces your current records and update log with friendly student examples.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Load Examples', onPress: loadSampleData },
      ]
    );
  };

  const handleReset = () => {
    Alert.alert(
      'Clear All Local Data?',
      'This permanently deletes all saved records, updates, and guide progress on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: () => void resetAllData(),
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <Text style={[typography.display, { color: colors.text, fontSize: scaleText(28) }]}>
        Settings
      </Text>
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>
        Customize colors, readability, defaults, and local data
      </Text>

      <SectionHeader title="Account & Profile" />
      <AppCard>
        <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
          Your Name (Optional)
        </Text>
        <TextInput
          value={settings.studentName}
          onChangeText={(studentName) => updateSettings({ studentName })}
          placeholder="e.g. Rithika"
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
        <View style={[styles.accountRow, { borderTopColor: colors.border }]}>
          <View style={styles.switchCopy}>
            <Text style={[typography.caption, { color: colors.textMuted, fontWeight: '700' }]}>
              {settings.isLoggedIn ? 'SIGNED IN AS' : 'GUEST SESSION'}
            </Text>
            <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
              {settings.isLoggedIn && settings.userEmail
                ? settings.userEmail
                : 'Not signed in'}
            </Text>
          </View>
          <Button
            title={settings.isLoggedIn ? 'Sign Out' : 'Login'}
            variant={settings.isLoggedIn ? 'outline' : 'primary'}
            size="sm"
            onPress={settings.isLoggedIn ? handleSignOut : handleOpenLogin}
          />
        </View>
      </AppCard>

      <SectionHeader title="Theme & Readability" />
      <AppCard>
        <View style={styles.segmentRow}>
          {THEME_OPTIONS.map((opt) => {
            const active = settings.theme === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => updateSettings({ theme: opt.key })}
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

        <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
          <View style={styles.switchCopy}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>
              Large Readable Text
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Gently increases font size for comfortable reading
            </Text>
          </View>
          <Switch
            value={settings.largeText}
            onValueChange={(largeText) => updateSettings({ largeText })}
            trackColor={{ false: colors.borderStrong, true: colors.secondary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </AppCard>

      <SectionHeader title="Defaults for New Records" />
      <AppCard>
        <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
          Default Priority
        </Text>
        <View style={styles.segmentRow}>
          {PRIORITIES.map((item) => {
            const active = settings.defaultPriority === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => updateSettings({ defaultPriority: item.key })}
                style={[
                  styles.segmentBtn,
                  {
                    backgroundColor: active ? colors.secondarySoft : colors.surfaceMuted,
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
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.quietRow}>
          <View style={styles.quietCol}>
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Quiet Start
            </Text>
            <TextInput
              value={settings.defaultQuietHoursStart}
              onChangeText={(defaultQuietHoursStart) =>
                updateSettings({ defaultQuietHoursStart })
              }
              placeholder="22:00"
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
          </View>
          <View style={styles.quietCol}>
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Quiet End
            </Text>
            <TextInput
              value={settings.defaultQuietHoursEnd}
              onChangeText={(defaultQuietHoursEnd) =>
                updateSettings({ defaultQuietHoursEnd })
              }
              placeholder="07:00"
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
          </View>
        </View>
      </AppCard>

      <SectionHeader title="Local Database Storage" />
      <AppCard tone="sky">
        <View style={styles.dbRow}>
          <View style={[styles.dbIconWrap, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="server-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.switchCopy}>
            <Text style={[typography.bodyMedium, { color: colors.text, fontWeight: '700' }]}>
              {dbStatus.engine === 'sqlite' ? 'SQLite Local Database' : 'Local Persistent Storage'}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {dbStatus.dbName} · {records.length} saved {records.length === 1 ? 'record' : 'records'}
            </Text>
            <Text style={[typography.caption, { color: colors.success, fontWeight: '700' }]}>
              Permanent offline storage active
            </Text>
          </View>
        </View>
        <Button
          title="Verify Saved Records"
          icon="checkmark-done-outline"
          variant="outline"
          size="sm"
          fullWidth
          onPress={() => void handleCheckDatabase()}
          style={{ marginTop: spacing.md }}
        />
      </AppCard>

      <SectionHeader title="Actions & Data" />
      <AppCard style={styles.actionsCard}>
        <Button
          title="View Welcome Screen"
          icon="sparkles-outline"
          variant="purple"
          fullWidth
          onPress={handleReplayWelcome}
        />
        <Button
          title="Open Profile Screen"
          icon="person-circle-outline"
          variant="secondary"
          fullWidth
          onPress={() => router.push('/profile')}
        />
        <Button
          title="View Notification Summary"
          icon="pie-chart-outline"
          variant="secondary"
          fullWidth
          onPress={() => router.push('/summary')}
        />
        <Button
          title="Share Status Summary Report"
          icon="share-social-outline"
          variant="primary"
          fullWidth
          onPress={handleShareReport}
        />
        <Button
          title="Load Student Example Records"
          icon="download-outline"
          variant="secondary"
          fullWidth
          onPress={handleLoadSamples}
        />
        <Button
          title="Clear All Local Data"
          icon="trash-outline"
          variant="danger"
          fullWidth
          onPress={handleReset}
        />
      </AppCard>

      <View style={styles.about}>
        <Text style={[typography.heading, { color: colors.primary }]}>Alertia v1.0.0</Text>
        <Text style={[typography.caption, { color: colors.secondary, fontWeight: '700' }]}>
          Never Miss an important Notification
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center' }]}>
          Built with React Native &amp; Expo. All records stay offline on your Android device.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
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
  quietRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  quietCol: {
    flex: 1,
  },
  actionsCard: {
    gap: spacing.md,
  },
  dbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dbIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderTopWidth: 1,
    paddingTop: spacing.md,
    marginTop: spacing.md,
  },
  about: {
    alignItems: 'center',
    marginTop: spacing.xxl,
    gap: 4,
    paddingHorizontal: spacing.lg,
  },
});

import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../src/components/common/AppCard';
import { Badge } from '../src/components/common/Badge';
import { Button } from '../src/components/common/Button';
import { ScreenContainer } from '../src/components/common/ScreenContainer';
import { SectionHeader } from '../src/components/common/SectionHeader';
import { ROUTES } from '../src/constants/routes';
import { radius, spacing, typography } from '../src/constants/theme';
import { useAlertia } from '../src/context/AlertiaContext';
import { useTheme } from '../src/context/ThemeContext';

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim();
  if (!source) return 'A';
  const parts = source.split(/[\s.@_-]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function ProfileScreen() {
  const router = useRouter();
  const { colors, scaleText } = useTheme();
  const { settings, summaryStats, updateSettings, logout } = useAlertia();

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(settings.studentName);

  const displayName = settings.studentName.trim() || 'Alertia Student';
  const displayEmail =
    settings.userEmail.trim() || 'Not signed in (Guest session)';
  const pendingCount = summaryStats.needsInfo + summaryStats.paused;

  const handleSaveName = () => {
    const cleaned = nameDraft.trim();
    if (cleaned.length < 2) {
      Alert.alert('Name Required', 'Please enter at least 2 characters for your name.');
      return;
    }
    updateSettings({ studentName: cleaned });
    setEditingName(false);
    Alert.alert('Profile Updated', `Your name has been updated to "${cleaned}".`);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout from Alertia?',
      'You can sign back in anytime. All your saved notifications stay safely stored on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace(ROUTES.LOGIN);
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer edges={['bottom']}>
      {/* Blue-Purple Profile Hero Card */}
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <View style={[styles.heroOrb, { backgroundColor: colors.secondary }]} />

        <View style={styles.avatarRing}>
          <Text style={styles.avatarText}>
            {getInitials(settings.studentName, settings.userEmail)}
          </Text>
        </View>

        <Text style={[styles.heroName, { fontSize: scaleText(24) }]} numberOfLines={1}>
          {displayName}
        </Text>
        <Text style={styles.heroEmail} numberOfLines={1}>
          {displayEmail}
        </Text>

        <View style={styles.sessionPill}>
          <Ionicons
            name={settings.isLoggedIn ? 'shield-checkmark' : 'person-outline'}
            size={14}
            color="#FFFFFF"
          />
          <Text style={styles.sessionText}>
            {settings.isLoggedIn ? 'SIGNED IN · OFFLINE PROFILE' : 'GUEST SESSION'}
          </Text>
        </View>
      </View>

      {/* Quick Notification Stats */}
      <SectionHeader title="Your Notification Snapshot" />
      <AppCard style={styles.statsCard}>
        <View style={styles.statsRow}>
          <View style={styles.statCol}>
            <Text style={[typography.title, { color: colors.primary }]}>
              {summaryStats.total}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>TOTAL</Text>
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statCol}>
            <Text style={[typography.title, { color: colors.warning }]}>
              {pendingCount}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>PENDING</Text>
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statCol}>
            <Text style={[typography.title, { color: colors.success }]}>
              {summaryStats.active}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>DONE</Text>
          </View>
          <View style={[styles.vDivider, { backgroundColor: colors.border }]} />
          <View style={styles.statCol}>
            <Text style={[typography.title, { color: colors.secondary }]}>
              {summaryStats.highPriority}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>KEY</Text>
          </View>
        </View>
      </AppCard>

      {/* User Account Information */}
      <SectionHeader title="Account Information" />
      <AppCard style={styles.infoCard}>
        {/* Name Row */}
        <View style={styles.infoRow}>
          <View style={[styles.iconBox, { backgroundColor: colors.indigoSoft }]}>
            <Ionicons name="person-outline" size={20} color={colors.indigo} />
          </View>
          <View style={styles.infoCopy}>
            <Text style={[typography.micro, { color: colors.textMuted }]}>USER NAME</Text>
            {editingName ? (
              <TextInput
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder="Enter your name"
                placeholderTextColor={colors.textMuted}
                autoFocus
                style={[
                  styles.nameInput,
                  {
                    color: colors.text,
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.borderStrong,
                  },
                ]}
              />
            ) : (
              <Text
                style={[typography.bodyMedium, { color: colors.text, fontSize: scaleText(16) }]}
              >
                {displayName}
              </Text>
            )}
          </View>
          {editingName ? (
            <View style={styles.editActions}>
              <Pressable onPress={handleSaveName} hitSlop={8}>
                <Ionicons name="checkmark-circle" size={24} color={colors.success} />
              </Pressable>
              <Pressable
                onPress={() => {
                  setNameDraft(settings.studentName);
                  setEditingName(false);
                }}
                hitSlop={8}
              >
                <Ionicons name="close-circle" size={24} color={colors.textMuted} />
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => {
                setNameDraft(settings.studentName);
                setEditingName(true);
              }}
              hitSlop={8}
              accessibilityLabel="Edit user name"
            >
              <Ionicons name="create-outline" size={20} color={colors.primary} />
            </Pressable>
          )}
        </View>

        <View style={[styles.hDivider, { backgroundColor: colors.border }]} />

        {/* Email Row */}
        <View style={styles.infoRow}>
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="mail-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.infoCopy}>
            <Text style={[typography.micro, { color: colors.textMuted }]}>EMAIL ADDRESS</Text>
            <Text
              style={[typography.bodyMedium, { color: colors.text, fontSize: scaleText(15) }]}
              numberOfLines={1}
            >
              {displayEmail}
            </Text>
          </View>
          <Badge
            label={settings.isLoggedIn ? 'Verified' : 'Guest'}
            tone={settings.isLoggedIn ? 'success' : 'neutral'}
          />
        </View>
      </AppCard>

      {/* Quick Links */}
      <SectionHeader title="Quick Access" />
      <AppCard style={styles.menuCard}>
        <Pressable
          onPress={() => router.push(ROUTES.SUMMARY)}
          style={styles.menuRow}
        >
          <View style={[styles.iconBox, { backgroundColor: colors.secondarySoft }]}>
            <Ionicons name="pie-chart-outline" size={20} color={colors.secondary} />
          </View>
          <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]}>
            Notification Summary
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>

        <View style={[styles.hDivider, { backgroundColor: colors.border }]} />

        <Pressable
          onPress={() => router.push(ROUTES.RECORDS)}
          style={styles.menuRow}
        >
          <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="albums-outline" size={20} color={colors.primary} />
          </View>
          <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]}>
            Saved Notifications
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>

        <View style={[styles.hDivider, { backgroundColor: colors.border }]} />

        <Pressable
          onPress={() => router.push(ROUTES.SETTINGS)}
          style={styles.menuRow}
        >
          <View style={[styles.iconBox, { backgroundColor: colors.infoSoft }]}>
            <Ionicons name="settings-outline" size={20} color={colors.info} />
          </View>
          <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]}>
            App Settings &amp; Theme
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      </AppCard>

      {/* Logout / Login Actions */}
      <View style={styles.actions}>
        {settings.isLoggedIn ? (
          <Button
            title="Logout"
            icon="log-out-outline"
            variant="danger"
            size="lg"
            fullWidth
            onPress={handleLogout}
          />
        ) : (
          <>
            <Button
              title="Login to Alertia"
              icon="log-in-outline"
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => router.push(ROUTES.LOGIN)}
            />
            <Button
              title="Create Account"
              icon="person-add-outline"
              variant="purple"
              size="md"
              fullWidth
              onPress={() => router.push(ROUTES.REGISTER)}
            />
          </>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: radius.xl,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    overflow: 'hidden',
    gap: 6,
  },
  heroOrb: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    right: -60,
    top: -70,
    opacity: 0.72,
  },
  avatarRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  avatarText: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  heroName: {
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  heroEmail: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  sessionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.full,
    marginTop: spacing.xs,
  },
  sessionText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  statsCard: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  vDivider: {
    width: 1,
    height: 36,
  },
  infoCard: {
    padding: 0,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: {
    flex: 1,
    gap: 2,
  },
  nameInput: {
    height: 40,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.sm + 2,
    fontSize: 15,
    marginTop: 2,
  },
  editActions: {
    flexDirection: 'row',
    gap: 6,
  },
  hDivider: {
    height: 1,
    marginLeft: spacing.lg + 40 + spacing.md,
  },
  menuCard: {
    padding: 0,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    gap: spacing.md,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
});

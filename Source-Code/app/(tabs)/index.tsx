import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Badge } from '../../src/components/common/Badge';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SectionHeader } from '../../src/components/common/SectionHeader';
import { AlertHistoryItem } from '../../src/components/history/AlertHistoryItem';
import { LocationBanner } from '../../src/components/home/LocationBanner';
import { QuickActionItem, QuickActionsGrid } from '../../src/components/home/QuickActionsGrid';
import { SosButton } from '../../src/components/home/SosButton';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import {
  callPhoneNumber,
  composeEmergencyMessage,
  shareAlertMessage,
} from '../../src/services/communication';
import { formatCountdown } from '../../src/utils/format';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    contacts,
    alerts,
    settings,
    activeRegion,
    primaryContact,
    location,
    locationLoading,
    locationError,
    activeAlert,
    timer,
    refreshLocation,
    triggerHaptic,
    createAlert,
  } = useAlertia();

  const handleSosPress = () => {
    triggerHaptic('heavy');
    router.push('/sos-active');
  };

  const handleShareLocation = async () => {
    triggerHaptic('light');
    const latestLocation = location ?? (settings.includeLocation ? await refreshLocation() : null);
    const body = composeEmergencyMessage(
      'Here is my current location shared via Alertia.',
      settings,
      latestLocation
    );
    const shared = await shareAlertMessage('Alertia — My Location', body);
    if (shared) {
      createAlert({
        type: 'location_share',
        title: 'Location Shared',
        message: latestLocation?.address ?? 'Shared live coordinates via device share sheet.',
        status: 'resolved',
        location: latestLocation,
        contactsNotified: contacts.map((c) => c.name),
      });
    }
  };

  const handleSafeCheckIn = async () => {
    triggerHaptic('success');
    const latestLocation = location ?? (settings.includeLocation ? await refreshLocation() : null);
    const body = composeEmergencyMessage(
      'I am safe right now. Quick check-in sent from Alertia.',
      settings,
      latestLocation
    );
    createAlert({
      type: 'checkin',
      title: 'Safety Check-In',
      message: 'Marked safe and recorded in Alertia activity log.',
      status: 'resolved',
      location: latestLocation,
      contactsNotified: primaryContact ? [primaryContact.name] : [],
    });
    Alert.alert('Checked In Safe', 'Your safety check-in has been logged.', [
      { text: 'Done', style: 'cancel' },
      {
        text: 'Share Update',
        onPress: () => void shareAlertMessage('I Am Safe — Alertia', body),
      },
    ]);
  };

  const handleCallPrimary = () => {
    triggerHaptic('medium');
    if (primaryContact) {
      void callPhoneNumber(primaryContact.phone, primaryContact.name);
      return;
    }
    Alert.alert(
      'No Primary Contact',
      'Add a trusted contact to call them with one tap, or call your emergency hotline instead.',
      [
        { text: 'Add Contact', onPress: () => router.push('/contacts') },
        {
          text: `Call ${activeRegion.primaryNumber}`,
          onPress: () => void callPhoneNumber(activeRegion.primaryNumber, activeRegion.name),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const quickActions: QuickActionItem[] = [
    {
      id: 'checkin',
      label: "I'm Safe",
      subtitle: 'Log quick check-in',
      icon: 'checkmark-circle',
      tint: 'success',
      onPress: () => void handleSafeCheckIn(),
    },
    {
      id: 'call-primary',
      label: primaryContact ? primaryContact.name.split(' ')[0] : 'Call Primary',
      subtitle: primaryContact ? primaryContact.phone : 'No contact saved',
      icon: 'call',
      tint: 'primary',
      onPress: handleCallPrimary,
    },
    {
      id: 'timer',
      label: timer.isActive ? 'Timer Active' : 'Safety Timer',
      subtitle: timer.isActive ? formatCountdown(timer.remainingSeconds) : 'Set auto check-in',
      icon: 'timer',
      tint: 'warning',
      onPress: () => router.push('/timer'),
    },
    {
      id: 'contacts',
      label: 'Contacts',
      subtitle: `${contacts.length} trusted saved`,
      icon: 'people',
      tint: 'info',
      onPress: () => router.push('/contacts'),
    },
  ];

  const recentAlerts = alerts.slice(0, 2);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View>
          <Text style={[typography.display, { color: colors.text }]}>Alertia</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {settings.profile.name.trim()
              ? `Ready to protect ${settings.profile.name.trim()}`
              : 'Personal Safety & Emergency Alerts'}
          </Text>
        </View>
        <Badge
          label={activeAlert ? 'Alert Active' : 'Protected'}
          tone={activeAlert ? 'danger' : 'success'}
        />
      </View>

      {activeAlert ? (
        <Pressable
          onPress={() => router.push('/sos-active')}
          style={[styles.activeBanner, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}
        >
          <Ionicons name="warning" size={20} color={colors.danger} />
          <View style={styles.bannerText}>
            <Text style={[typography.bodyMedium, { color: colors.danger }]}>
              Emergency SOS is currently active
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Tap to open controls or mark yourself safe
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.danger} />
        </Pressable>
      ) : null}

      <SosButton
        onPress={handleSosPress}
        isAlertActive={Boolean(activeAlert)}
        countdownSeconds={settings.sosCountdownSeconds}
      />

      <LocationBanner
        location={location}
        loading={locationLoading}
        error={locationError}
        onRefresh={() => void refreshLocation()}
        onShare={() => void handleShareLocation()}
      />

      <SectionHeader title="Quick Actions" />
      <QuickActionsGrid actions={quickActions} />

      <SectionHeader
        title={`Emergency Hotlines · ${activeRegion.name}`}
        actionLabel="Change Region"
        onAction={() => router.push('/settings')}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.hotlineScroll}
      >
        {activeRegion.hotlines.map((line) => (
          <Pressable
            key={line.id}
            onPress={() => {
              triggerHaptic('medium');
              void callPhoneNumber(line.number, line.label);
            }}
            style={({ pressed }) => [
              styles.hotlineCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <View style={[styles.hotlineIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons
                name={
                  line.icon === 'shield'
                    ? 'shield-outline'
                    : line.icon === 'medical'
                      ? 'medkit-outline'
                      : line.icon === 'flame'
                        ? 'flame-outline'
                        : 'call-outline'
                }
                size={18}
                color={colors.primary}
              />
            </View>
            <Text style={[typography.heading, { color: colors.primary }]}>{line.number}</Text>
            <Text style={[typography.caption, { color: colors.text, fontWeight: '700' }]} numberOfLines={1}>
              {line.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeader
        title="Recent Activity"
        actionLabel={alerts.length > 0 ? 'View All' : undefined}
        onAction={() => router.push('/history')}
      />
      {recentAlerts.length > 0 ? (
        recentAlerts.map((item) => (
          <AlertHistoryItem
            key={item.id}
            alert={item}
            onPress={() =>
              router.push({ pathname: '/alert/[id]', params: { id: item.id } })
            }
          />
        ))
      ) : (
        <AppCard>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>No alerts logged yet</Text>
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>
            SOS activations, safety check-ins, timers, and location shares will appear here.
          </Text>
        </AppCard>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    marginTop: spacing.md,
  },
  bannerText: {
    flex: 1,
  },
  hotlineScroll: {
    gap: spacing.md,
    paddingRight: spacing.sm,
  },
  hotlineCard: {
    width: 126,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md + 2,
    gap: 4,
  },
  hotlineIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
});

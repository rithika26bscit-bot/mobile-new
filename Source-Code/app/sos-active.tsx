import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, spacing, typography } from '../src/constants/theme';
import { useAlertia } from '../src/context/AlertiaContext';
import {
  callPhoneNumber,
  composeEmergencyMessage,
  sendSmsToContacts,
  shareAlertMessage,
} from '../src/services/communication';
import { formatCoordinates, formatCountdown } from '../src/utils/format';

export default function SosActiveScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ source?: string }>();
  const {
    contacts,
    settings,
    activeRegion,
    primaryContact,
    location,
    activeAlert,
    refreshLocation,
    createAlert,
    resolveAlert,
    cancelAlert,
    triggerHaptic,
  } = useAlertia();

  const initialCountdown = activeAlert
    ? 0
    : params.source === 'timer'
      ? 5
      : settings.sosCountdownSeconds;

  const [countdown, setCountdown] = useState<number>(initialCountdown);
  const [phase, setPhase] = useState<'countdown' | 'active'>(
    activeAlert || initialCountdown === 0 ? 'active' : 'countdown'
  );
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [strobeEnabled, setStrobeEnabled] = useState<boolean>(false);
  const [currentAlertId, setCurrentAlertId] = useState<string | null>(activeAlert?.id ?? null);

  const triggeredRef = useRef<boolean>(Boolean(activeAlert));
  const pulseAnim = useRef(new Animated.Value(0)).current;

  const activateEmergency = useCallback(async () => {
    if (triggeredRef.current) return;
    triggeredRef.current = true;
    setPhase('active');
    triggerHaptic('error');

    if (settings.vibrationPatternEnabled) {
      Vibration.vibrate([0, 500, 200, 500]);
    }

    const latestLocation = location ?? (settings.includeLocation ? await refreshLocation() : null);
    const composed = composeEmergencyMessage(settings.customMessage, settings, latestLocation);
    const record = createAlert({
      type: 'sos',
      title: params.source === 'timer' ? 'Timer Expired — SOS Alert' : 'Emergency SOS Triggered',
      message: composed,
      status: 'active',
      location: latestLocation,
      contactsNotified: contacts.map((c) => c.name),
      makeActive: true,
    });
    setCurrentAlertId(record.id);
  }, [contacts, createAlert, location, params.source, refreshLocation, settings, triggerHaptic]);

  useEffect(() => {
    if (phase === 'active' && !triggeredRef.current) {
      void activateEmergency();
    }
  }, [phase, activateEmergency]);

  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      void activateEmergency();
      return;
    }

    if (settings.vibrationPatternEnabled) {
      Vibration.vibrate(140);
    }
    triggerHaptic('warning');

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [phase, countdown, activateEmergency, settings.vibrationPatternEnabled, triggerHaptic]);

  useEffect(() => {
    if (phase !== 'active') return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: strobeEnabled ? 220 : 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: strobeEnabled ? 220 : 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [strobeEnabled, pulseAnim]);

  const handleCancelCountdown = () => {
    Vibration.cancel();
    triggerHaptic('success');
    if (currentAlertId) {
      cancelAlert(currentAlertId);
    }
    router.back();
  };

  const handleMarkSafe = () => {
    Vibration.cancel();
    triggerHaptic('success');
    const id = currentAlertId ?? activeAlert?.id;
    if (id) {
      resolveAlert(id, 'User confirmed safe and ended SOS alert.');
    }
    router.back();
  };

  const emergencyBody = composeEmergencyMessage(settings.customMessage, settings, location);

  const bgColor = phase === 'countdown' ? '#7F1D1D' : strobeEnabled ? '#B91C1C' : '#991B1B';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: bgColor }]}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {phase === 'countdown' ? (
          <View style={styles.countdownWrap}>
            <Text style={styles.eyebrow}>
              {params.source === 'timer' ? 'SAFETY TIMER EXPIRED' : 'PREPARING SOS ALERT'}
            </Text>

            <Animated.View
              style={[
                styles.countCircle,
                {
                  transform: [
                    {
                      scale: pulseAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.07],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Text style={styles.countNumber}>{countdown}</Text>
            </Animated.View>

            <Text style={styles.countSubtitle}>
              Alertia will activate your emergency SOS screen and log your GPS location when the countdown reaches zero.
            </Text>

            <Pressable
              onPress={() => void activateEmergency()}
              style={({ pressed }) => [styles.sendNowBtn, { opacity: pressed ? 0.82 : 1 }]}
            >
              <Ionicons name="flash" size={20} color="#991B1B" />
              <Text style={styles.sendNowText}>Activate Now</Text>
            </Pressable>

            <Pressable
              onPress={handleCancelCountdown}
              style={({ pressed }) => [styles.cancelBtn, { opacity: pressed ? 0.82 : 1 }]}
            >
              <Ionicons name="close-circle" size={22} color="#FFFFFF" />
              <Text style={styles.cancelText}>I AM SAFE — CANCEL</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.activeWrap}>
            <View style={styles.activeHeader}>
              <Animated.View
                style={[
                  styles.liveDot,
                  {
                    opacity: pulseAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.35, 1],
                    }),
                  },
                ]}
              />
              <Text style={styles.eyebrow}>SOS ALERT ACTIVE</Text>
            </View>

            <Text style={styles.activeTitle}>Emergency Controls</Text>
            <Text style={styles.elapsedText}>Active for {formatCountdown(elapsedSeconds)}</Text>

            <View style={styles.infoCard}>
              <Ionicons name="location" size={20} color="#FCA5A5" />
              <View style={styles.infoBody}>
                <Text style={styles.infoTitle}>
                  {location ? location.address ?? 'Coordinates Captured' : 'No GPS Fix Yet'}
                </Text>
                <Text style={styles.infoMeta}>
                  {location
                    ? formatCoordinates(location)
                    : 'Tap refresh to fetch location for your message.'}
                </Text>
              </View>
              <Pressable onPress={() => void refreshLocation()} hitSlop={8}>
                <Ionicons name="refresh" size={20} color="#FFFFFF" />
              </Pressable>
            </View>

            <View style={styles.actionsStack}>
              <Pressable
                onPress={() => void callPhoneNumber(activeRegion.primaryNumber, activeRegion.name)}
                style={({ pressed }) => [styles.whiteAction, { opacity: pressed ? 0.82 : 1 }]}
              >
                <Ionicons name="call" size={22} color="#991B1B" />
                <Text style={styles.whiteActionText}>
                  Call Emergency ({activeRegion.primaryNumber})
                </Text>
              </Pressable>

              {primaryContact ? (
                <Pressable
                  onPress={() => void callPhoneNumber(primaryContact.phone, primaryContact.name)}
                  style={({ pressed }) => [styles.outlineAction, { opacity: pressed ? 0.8 : 1 }]}
                >
                  <Ionicons name="person" size={20} color="#FFFFFF" />
                  <Text style={styles.outlineActionText}>
                    Call {primaryContact.name}
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => void sendSmsToContacts(contacts, emergencyBody)}
                style={({ pressed }) => [styles.outlineAction, { opacity: pressed ? 0.8 : 1 }]}
              >
                <Ionicons name="chatbubbles" size={20} color="#FFFFFF" />
                <Text style={styles.outlineActionText}>
                  {contacts.length > 0
                    ? `Send SOS SMS (${contacts.length})`
                    : 'Send SOS SMS (Add Contacts)'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void shareAlertMessage('Alertia SOS Alert', emergencyBody)}
                style={({ pressed }) => [styles.outlineAction, { opacity: pressed ? 0.8 : 1 }]}
              >
                <Ionicons name="share-social" size={20} color="#FFFFFF" />
                <Text style={styles.outlineActionText}>Share Alert &amp; Map Link</Text>
              </Pressable>

              <Pressable
                onPress={() => setStrobeEnabled((prev) => !prev)}
                style={({ pressed }) => [
                  styles.outlineAction,
                  strobeEnabled && { backgroundColor: 'rgba(255,255,255,0.22)' },
                  { opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Ionicons name={strobeEnabled ? 'flashlight' : 'flashlight-outline'} size={20} color="#FFFFFF" />
                <Text style={styles.outlineActionText}>
                  {strobeEnabled ? 'Stop Visual Beacon Pulse' : 'Start Visual Beacon Pulse'}
                </Text>
              </Pressable>
            </View>

            <Pressable
              onPress={handleMarkSafe}
              style={({ pressed }) => [styles.safeBtn, { opacity: pressed ? 0.82 : 1 }]}
            >
              <Ionicons name="shield-checkmark" size={22} color="#FFFFFF" />
              <Text style={styles.safeBtnText}>I Am Safe — End Alert</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    justifyContent: 'center',
  },
  countdownWrap: {
    alignItems: 'center',
    gap: spacing.xl,
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: '#FECACA',
  },
  countCircle: {
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.85)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countNumber: {
    fontSize: 82,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  countSubtitle: {
    ...typography.body,
    color: '#FEE2E2',
    textAlign: 'center',
    maxWidth: 310,
  },
  sendNowBtn: {
    width: '100%',
    height: 54,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  sendNowText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#991B1B',
  },
  cancelBtn: {
    width: '100%',
    height: 56,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.8)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  cancelText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  activeWrap: {
    gap: spacing.lg,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FCA5A5',
  },
  activeTitle: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  elapsedText: {
    ...typography.bodyMedium,
    color: '#FECACA',
    textAlign: 'center',
    marginTop: -spacing.sm,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: 'rgba(0,0,0,0.22)',
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  infoBody: {
    flex: 1,
    gap: 2,
  },
  infoTitle: {
    ...typography.bodyMedium,
    color: '#FFFFFF',
  },
  infoMeta: {
    ...typography.caption,
    color: '#FECACA',
  },
  actionsStack: {
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  whiteAction: {
    height: 54,
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  whiteActionText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#991B1B',
  },
  outlineAction: {
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  outlineActionText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  safeBtn: {
    height: 58,
    borderRadius: radius.md,
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  safeBtnText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});

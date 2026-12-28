import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/common/Button';
import { ROUTES } from '../src/constants/routes';
import { radius, spacing, typography } from '../src/constants/theme';
import { useAlertia } from '../src/context/AlertiaContext';
import { useTheme } from '../src/context/ThemeContext';

const HIGHLIGHTS = [
  {
    id: 'guide',
    icon: 'book-outline' as const,
    title: 'Clear, Student-Friendly Guide',
    desc: 'Plain-English steps show exactly what information is needed to organize alerts.',
    tint: 'blue' as const,
  },
  {
    id: 'records',
    icon: 'albums-outline' as const,
    title: 'Organized Notification Records',
    desc: 'Group class, exam, assignment & fee alerts and update entries over time.',
    tint: 'purple' as const,
  },
  {
    id: 'summary',
    icon: 'stats-chart-outline' as const,
    title: 'Instant Status Summary',
    desc: 'Spot missing details fast and share a clean snapshot of your current setup.',
    tint: 'indigo' as const,
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors, isDark, scaleText } = useTheme();
  const { markWelcomeSeen } = useAlertia();

  const handleLogin = () => {
    router.push(ROUTES.LOGIN);
  };

  const handleRegister = () => {
    router.push(ROUTES.REGISTER);
  };

  const handleReadGuide = () => {
    markWelcomeSeen();
    router.replace(ROUTES.GUIDE);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Decorative soft blue & purple background orbs */}
      <View
        pointerEvents="none"
        style={[styles.orbTopRight, { backgroundColor: colors.secondarySoft }]}
      />
      <View
        pointerEvents="none"
        style={[styles.orbBottomLeft, { backgroundColor: colors.primarySoft }]}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top colorful pill */}
        <View style={[styles.eyebrowPill, { backgroundColor: colors.surface, borderColor: colors.borderStrong }]}>
          <Ionicons name="sparkles" size={14} color={colors.secondary} />
          <Text style={[typography.micro, { color: colors.indigo }]}>
            YOUR SMART NOTIFICATION ORGANIZER
          </Text>
        </View>

        {/* Hero brand block */}
        <View style={styles.heroBlock}>
          <View
            style={[
              styles.logoFrame,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderStrong,
                shadowColor: colors.secondary,
              },
            ]}
          >
            <Image
              source={require('../assets/images/icon.png')}
              style={styles.logoImage}
              resizeMode="cover"
            />
          </View>

          <Text style={[styles.appName, { color: colors.text, fontSize: scaleText(42) }]}>
            Alertia
          </Text>

          <View style={[styles.taglineWrap, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.tagline, { color: colors.primaryDark, fontSize: scaleText(16) }]}>
              Never Miss an important Notification
            </Text>
          </View>

          <Text
            style={[
              typography.body,
              styles.subtitle,
              { color: colors.textSecondary, fontSize: scaleText(15) },
            ]}
          >
            Stop guessing how to set up your alerts. Alertia explains everything simply, keeps your records organized, and tracks what&apos;s ready at a glance.
          </Text>
        </View>

        {/* 3 colourful feature cards */}
        <View style={styles.features}>
          {HIGHLIGHTS.map((item) => {
            const palette = {
              blue: { bg: colors.primarySoft, fg: colors.primary },
              purple: { bg: colors.secondarySoft, fg: colors.secondary },
              indigo: { bg: colors.indigoSoft, fg: colors.indigo },
            }[item.tint];

            return (
              <View
                key={item.id}
                style={[
                  styles.featureCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    shadowColor: colors.cardShadow,
                  },
                ]}
              >
                <View style={[styles.featureIcon, { backgroundColor: palette.bg }]}>
                  <Ionicons name={item.icon} size={22} color={palette.fg} />
                </View>
                <View style={styles.featureCopy}>
                  <Text
                    style={[
                      typography.bodyMedium,
                      { color: colors.text, fontWeight: '700', fontSize: scaleText(15) },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      typography.caption,
                      { color: colors.textMuted, fontSize: scaleText(13) },
                    ]}
                  >
                    {item.desc}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Actions: Login, Create Account & Quick Guide */}
        <View style={styles.actions}>
          <Button
            title="Login to Alertia"
            icon="log-in-outline"
            variant="primary"
            size="lg"
            fullWidth
            onPress={handleLogin}
          />
          <Button
            title="Create Account"
            icon="person-add-outline"
            variant="purple"
            size="lg"
            fullWidth
            onPress={handleRegister}
          />
          <Button
            title="Explore Quick Guide First"
            icon="book-outline"
            variant="ghost"
            size="sm"
            fullWidth
            onPress={handleReadGuide}
          />
        </View>

        <Text style={[typography.caption, styles.footerNote, { color: colors.textMuted }]}>
          100% offline · Student-friendly · No account required
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    overflow: 'hidden',
  },
  orbTopRight: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    top: -70,
    right: -80,
    opacity: 0.75,
  },
  orbBottomLeft: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    bottom: -90,
    left: -90,
    opacity: 0.65,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    justifyContent: 'center',
  },
  eyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    paddingHorizontal: spacing.md + 2,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    marginBottom: spacing.xl,
  },
  heroBlock: {
    alignItems: 'center',
    gap: spacing.md,
  },
  logoFrame: {
    width: 112,
    height: 112,
    borderRadius: 30,
    borderWidth: 3,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 18,
    elevation: 8,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  appName: {
    fontWeight: '900',
    letterSpacing: -0.8,
    marginTop: spacing.xs,
  },
  taglineWrap: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  tagline: {
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 330,
    marginTop: spacing.xs,
  },
  features: {
    marginTop: spacing.xxl,
    gap: spacing.md,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md + 2,
    gap: spacing.md,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  featureIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCopy: {
    flex: 1,
    gap: 2,
  },
  actions: {
    marginTop: spacing.xxl,
    gap: spacing.md,
  },
  footerNote: {
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});

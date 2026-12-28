import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/common/Button';
import { ROUTES } from '../src/constants/routes';
import { radius, spacing, typography } from '../src/constants/theme';
import { useAlertia } from '../src/context/AlertiaContext';
import { useTheme } from '../src/context/ThemeContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const { colors, isDark, scaleText } = useTheme();
  const { settings, loginWithEmail, markWelcomeSeen } = useAlertia();

  const [email, setEmail] = useState(settings.userEmail ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = () => {
    const trimmedEmail = email.trim();
    let valid = true;

    if (!trimmedEmail) {
      setEmailError('Please enter your email address.');
      valid = false;
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError('Enter a valid email (e.g. student@college.edu).');
      valid = false;
    } else {
      setEmailError(null);
    }

    if (!password) {
      setPasswordError('Please enter your password.');
      valid = false;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      valid = false;
    } else {
      setPasswordError(null);
    }

    if (!valid) return;

    setSubmitting(true);
    setTimeout(() => {
      loginWithEmail(trimmedEmail);
      setSubmitting(false);
      router.replace(ROUTES.TABS);
    }, 350);
  };

  const handleGuestContinue = () => {
    markWelcomeSeen();
    router.replace(ROUTES.TABS);
  };

  const handleBackToWelcome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(ROUTES.WELCOME);
    }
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

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button to Welcome screen */}
          <Pressable
            onPress={handleBackToWelcome}
            style={[
              styles.backBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessibilityLabel="Back to welcome screen"
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>

          {/* Header & brand emblem */}
          <View style={styles.brandBlock}>
            <View
              style={[
                styles.logoFrame,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderStrong,
                  shadowColor: colors.primary,
                },
              ]}
            >
              <Image
                source={require('../assets/images/icon.png')}
                style={styles.logoImage}
                resizeMode="cover"
              />
            </View>
            <Text style={[typography.display, { color: colors.text, fontSize: scaleText(30) }]}>
              Welcome Back
            </Text>
            <Text
              style={[
                typography.body,
                styles.subtitle,
                { color: colors.textMuted, fontSize: scaleText(14) },
              ]}
            >
              Sign in to Alertia and never miss an important notification.
            </Text>
          </View>

          {/* Login form card */}
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                shadowColor: colors.cardShadow,
              },
            ]}
          >
            {/* Email Field */}
            <View style={styles.fieldGroup}>
              <Text style={[typography.caption, styles.label, { color: colors.text }]}>
                Email Address
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: emailError ? colors.danger : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color={emailError ? colors.danger : colors.primary}
                />
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (emailError) setEmailError(null);
                  }}
                  placeholder="you@college.edu"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  style={[styles.input, { color: colors.text, fontSize: scaleText(15) }]}
                />
              </View>
              {emailError ? (
                <Text style={[typography.caption, { color: colors.danger, fontWeight: '600' }]}>
                  {emailError}
                </Text>
              ) : null}
            </View>

            {/* Password Field */}
            <View style={styles.fieldGroup}>
              <Text style={[typography.caption, styles.label, { color: colors.text }]}>
                Password
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: passwordError ? colors.danger : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={passwordError ? colors.danger : colors.secondary}
                />
                <TextInput
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (passwordError) setPasswordError(null);
                  }}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                  style={[styles.input, { color: colors.text, fontSize: scaleText(15) }]}
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={10}
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
              {passwordError ? (
                <Text style={[typography.caption, { color: colors.danger, fontWeight: '600' }]}>
                  {passwordError}
                </Text>
              ) : null}
            </View>

            {/* Login Button */}
            <Button
              title="Login"
              icon="log-in-outline"
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
              onPress={handleLogin}
              style={styles.loginBtn}
            />

            {/* Accessible offline demo hint */}
            <View style={[styles.hintBox, { backgroundColor: colors.surfaceLavender }]}>
              <Ionicons name="shield-checkmark-outline" size={17} color={colors.secondary} />
              <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
                Offline student mode: enter any valid email and a 6+ character password to sign in locally on this device.
              </Text>
            </View>
          </View>

          {/* Secondary register & guest options */}
          <View style={styles.secondaryActions}>
            <View style={styles.registerRow}>
              <Text style={[typography.caption, { color: colors.textSecondary, fontSize: scaleText(14) }]}>
                Don&apos;t have an account?
              </Text>
              <Pressable onPress={() => router.replace(ROUTES.REGISTER)} hitSlop={8}>
                <Text style={[typography.bodyMedium, { color: colors.secondary, fontWeight: '800', fontSize: scaleText(14) }]}>
                  Register
                </Text>
              </Pressable>
            </View>
            <Button
              title="Continue as Guest"
              variant="ghost"
              size="sm"
              onPress={handleGuestContinue}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    overflow: 'hidden',
  },
  flex: {
    flex: 1,
  },
  orbTopRight: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    top: -65,
    right: -75,
    opacity: 0.72,
  },
  orbBottomLeft: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    bottom: -90,
    left: -85,
    opacity: 0.65,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    justifyContent: 'center',
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  brandBlock: {
    alignItems: 'center',
    gap: spacing.xs + 2,
    marginBottom: spacing.xl,
  },
  logoFrame: {
    width: 82,
    height: 82,
    borderRadius: 22,
    borderWidth: 2.5,
    overflow: 'hidden',
    marginBottom: spacing.sm,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 6,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 300,
  },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    gap: spacing.lg,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontWeight: '700',
    marginLeft: 2,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: radius.md,
    borderWidth: 1.2,
    paddingHorizontal: spacing.md + 2,
    gap: spacing.sm + 2,
  },
  input: {
    flex: 1,
    height: '100%',
  },
  loginBtn: {
    marginTop: spacing.xs,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  secondaryActions: {
    marginTop: spacing.lg,
    alignItems: 'center',
    gap: spacing.xs,
  },
  registerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});

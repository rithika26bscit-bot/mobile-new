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

export default function RegisterScreen() {
  const router = useRouter();
  const { colors, isDark, scaleText } = useTheme();
  const { registerUser } = useAlertia();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirm?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = () => {
    const nextErrors: typeof errors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = 'Please enter your full name.';
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email (e.g. student@college.edu).';
    }

    if (!password) {
      nextErrors.password = 'Please create a password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword) {
      nextErrors.confirm = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirm = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setTimeout(() => {
      registerUser(trimmedName, trimmedEmail);
      setSubmitting(false);
      router.replace(ROUTES.TABS);
    }, 350);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace(ROUTES.WELCOME);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Decorative blue & purple orbs */}
      <View
        pointerEvents="none"
        style={[styles.orbTopLeft, { backgroundColor: colors.primarySoft }]}
      />
      <View
        pointerEvents="none"
        style={[styles.orbBottomRight, { backgroundColor: colors.secondarySoft }]}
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
          <Pressable
            onPress={handleBack}
            style={[
              styles.backBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessibilityLabel="Go back to welcome screen"
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
          </Pressable>

          <View style={styles.brandBlock}>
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
            <Text style={[typography.display, { color: colors.text, fontSize: scaleText(28) }]}>
              Create Account
            </Text>
            <Text
              style={[
                typography.body,
                styles.subtitle,
                { color: colors.textMuted, fontSize: scaleText(14) },
              ]}
            >
              Join Alertia to organize your notifications with clarity.
            </Text>
          </View>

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
            {/* Name */}
            <View style={styles.fieldGroup}>
              <Text style={[typography.caption, styles.label, { color: colors.text }]}>
                Full Name
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: errors.name ? colors.danger : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={19}
                  color={errors.name ? colors.danger : colors.indigo}
                />
                <TextInput
                  value={name}
                  onChangeText={(text) => {
                    setName(text);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="e.g. Rithika Nair"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="words"
                  autoComplete="name"
                  textContentType="name"
                  returnKeyType="next"
                  style={[styles.input, { color: colors.text, fontSize: scaleText(15) }]}
                />
              </View>
              {errors.name ? (
                <Text style={[typography.caption, { color: colors.danger, fontWeight: '600' }]}>
                  {errors.name}
                </Text>
              ) : null}
            </View>

            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={[typography.caption, styles.label, { color: colors.text }]}>
                Email Address
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: errors.email ? colors.danger : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={19}
                  color={errors.email ? colors.danger : colors.primary}
                />
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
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
              {errors.email ? (
                <Text style={[typography.caption, { color: colors.danger, fontWeight: '600' }]}>
                  {errors.email}
                </Text>
              ) : null}
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <Text style={[typography.caption, styles.label, { color: colors.text }]}>
                Password
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: errors.password ? colors.danger : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={19}
                  color={errors.password ? colors.danger : colors.secondary}
                />
                <TextInput
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  placeholder="At least 6 characters"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  returnKeyType="next"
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
              {errors.password ? (
                <Text style={[typography.caption, { color: colors.danger, fontWeight: '600' }]}>
                  {errors.password}
                </Text>
              ) : null}
            </View>

            {/* Confirm Password */}
            <View style={styles.fieldGroup}>
              <Text style={[typography.caption, styles.label, { color: colors.text }]}>
                Confirm Password
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: errors.confirm ? colors.danger : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={19}
                  color={errors.confirm ? colors.danger : colors.secondary}
                />
                <TextInput
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    if (errors.confirm) setErrors((prev) => ({ ...prev, confirm: undefined }));
                  }}
                  placeholder="Re-enter your password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  autoCorrect={false}
                  textContentType="newPassword"
                  returnKeyType="done"
                  onSubmitEditing={handleRegister}
                  style={[styles.input, { color: colors.text, fontSize: scaleText(15) }]}
                />
                <Pressable
                  onPress={() => setShowConfirm((prev) => !prev)}
                  hitSlop={10}
                  accessibilityLabel={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  <Ionicons
                    name={showConfirm ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textMuted}
                  />
                </Pressable>
              </View>
              {errors.confirm ? (
                <Text style={[typography.caption, { color: colors.danger, fontWeight: '600' }]}>
                  {errors.confirm}
                </Text>
              ) : null}
            </View>

            {/* Register Button */}
            <Button
              title="Create Account"
              icon="person-add-outline"
              variant="purple"
              size="lg"
              fullWidth
              loading={submitting}
              onPress={handleRegister}
              style={styles.submitBtn}
            />

            <View style={[styles.hintBox, { backgroundColor: colors.surfaceSky }]}>
              <Ionicons name="information-circle-outline" size={17} color={colors.primary} />
              <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
                Offline student profile: your name and email stay saved privately on this device.
              </Text>
            </View>
          </View>

          <View style={styles.switchRow}>
            <Text style={[typography.caption, { color: colors.textSecondary, fontSize: scaleText(14) }]}>
              Already have an account?
            </Text>
            <Pressable onPress={() => router.replace(ROUTES.LOGIN)} hitSlop={8}>
              <Text style={[typography.bodyMedium, { color: colors.primary, fontWeight: '800', fontSize: scaleText(14) }]}>
                Login
              </Text>
            </Pressable>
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
  orbTopLeft: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    top: -65,
    left: -75,
    opacity: 0.72,
  },
  orbBottomRight: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    bottom: -90,
    right: -85,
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
    marginBottom: spacing.md,
  },
  brandBlock: {
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.lg,
  },
  logoFrame: {
    width: 74,
    height: 74,
    borderRadius: 20,
    borderWidth: 2.5,
    overflow: 'hidden',
    marginBottom: spacing.xs + 2,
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
    gap: spacing.md,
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
    height: 50,
    borderRadius: radius.md,
    borderWidth: 1.2,
    paddingHorizontal: spacing.md + 2,
    gap: spacing.sm + 2,
  },
  input: {
    flex: 1,
    height: '100%',
  },
  submitBtn: {
    marginTop: spacing.xs,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.lg,
  },
});

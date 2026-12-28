import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

type ButtonVariant = 'primary' | 'purple' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'white';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  fullWidth = false,
  size = 'md',
  style,
  textStyle,
}: ButtonProps) {
  const { colors, scaleText } = useTheme();

  const configs: Record<ButtonVariant, { bg: string; fg: string; border: string }> = {
    primary: { bg: colors.primary, fg: '#FFFFFF', border: colors.primary },
    purple: { bg: colors.secondary, fg: '#FFFFFF', border: colors.secondary },
    secondary: { bg: colors.indigoSoft, fg: colors.indigo, border: colors.indigoSoft },
    outline: { bg: colors.surface, fg: colors.text, border: colors.borderStrong },
    danger: { bg: colors.dangerSoft, fg: colors.danger, border: colors.dangerSoft },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    white: { bg: '#FFFFFF', fg: colors.primary, border: '#FFFFFF' },
  };

  const heights = { sm: 40, md: 48, lg: 56 };
  const padX = { sm: spacing.md, md: spacing.lg, lg: spacing.xl };
  const { bg, fg, border } = configs[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: bg,
          borderColor: border,
          height: heights[size],
          paddingHorizontal: padX[size],
          opacity: disabled ? 0.5 : pressed ? 0.84 : 1,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={fg} />
      ) : (
        <>
          {icon ? (
            <Ionicons
              name={icon}
              size={size === 'sm' ? 16 : 19}
              color={fg}
              style={styles.icon}
            />
          ) : null}
          <Text
            style={[
              size === 'sm' ? typography.caption : typography.bodyMedium,
              {
                color: fg,
                fontWeight: '700',
                fontSize: scaleText(size === 'sm' ? 13 : 15),
              },
              textStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
  },
  icon: {
    marginRight: spacing.sm,
  },
});

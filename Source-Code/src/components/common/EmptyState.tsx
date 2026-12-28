import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Button } from './Button';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { colors, scaleText } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.surface, borderColor: colors.borderStrong },
      ]}
    >
      <View style={[styles.iconCircle, { backgroundColor: colors.secondarySoft }]}>
        <Ionicons name={icon} size={30} color={colors.secondary} />
      </View>
      <Text
        style={[
          typography.heading,
          { color: colors.text, textAlign: 'center', fontSize: scaleText(17) },
        ]}
      >
        {title}
      </Text>
      <Text
        style={[
          typography.body,
          styles.description,
          { color: colors.textMuted, textAlign: 'center', fontSize: scaleText(14) },
        ]}
      >
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} icon="add" style={styles.button} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  description: {
    marginTop: spacing.xs + 2,
    maxWidth: 280,
  },
  button: {
    marginTop: spacing.xl,
  },
});

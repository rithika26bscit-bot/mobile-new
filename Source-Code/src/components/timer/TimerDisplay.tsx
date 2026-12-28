import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { formatCountdown } from '../../utils/format';

interface TimerDisplayProps {
  label: string;
  remainingSeconds: number;
  durationSeconds: number;
  isPaused: boolean;
  isExpired: boolean;
}

export function TimerDisplay({
  label,
  remainingSeconds,
  durationSeconds,
  isPaused,
  isExpired,
}: TimerDisplayProps) {
  const { colors } = useTheme();

  const progress =
    durationSeconds > 0
      ? Math.max(0, Math.min(1, remainingSeconds / durationSeconds))
      : 0;

  const accentColor = isExpired
    ? colors.danger
    : isPaused
      ? colors.warning
      : progress < 0.2
        ? colors.danger
        : colors.success;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: isExpired ? colors.danger : colors.border,
        },
      ]}
    >
      <View style={[styles.ringOuter, { borderColor: colors.surfaceMuted }]}>
        <View style={[styles.ringInner, { borderColor: accentColor }]}>
          <Text style={[typography.micro, { color: accentColor }]}>
            {isExpired ? 'TIME EXPIRED' : isPaused ? 'PAUSED' : 'ACTIVE CHECK-IN'}
          </Text>
          <Text style={[styles.timeText, { color: colors.text }]}>
            {formatCountdown(remainingSeconds)}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
            {label}
          </Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={[styles.track, { backgroundColor: colors.surfaceMuted }]}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: accentColor,
                width: `${Math.round(progress * 100)}%`,
              },
            ]}
          />
        </View>
        <View style={styles.progressMeta}>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {Math.round(progress * 100)}% remaining
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Total {formatCountdown(durationSeconds)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xl,
    alignItems: 'center',
  },
  ringOuter: {
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.md,
  },
  ringInner: {
    width: 184,
    height: 184,
    borderRadius: 92,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    gap: 6,
  },
  timeText: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: 1,
    fontVariant: ['tabular-nums'],
  },
  progressSection: {
    width: '100%',
    marginTop: spacing.lg,
    gap: spacing.xs + 2,
  },
  track: {
    width: '100%',
    height: 8,
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

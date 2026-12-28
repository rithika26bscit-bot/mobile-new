import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { StatusSummaryStats } from '../../types';

export type DashboardMetricKey = 'total' | 'completed' | 'pending' | 'important';

interface StatusKpiGridProps {
  stats: StatusSummaryStats;
  onCardPress?: (key: DashboardMetricKey) => void;
}

export function StatusKpiGrid({ stats, onCardPress }: StatusKpiGridProps) {
  const { colors, scaleText } = useTheme();
  const pendingCount = stats.needsInfo + stats.paused;

  const items: {
    key: DashboardMetricKey;
    label: string;
    subtitle: string;
    value: number;
    icon: keyof typeof Ionicons.glyphMap;
    bg: string;
    fg: string;
  }[] = [
    {
      key: 'total',
      label: 'Total Notifications',
      subtitle: 'All tracked records',
      value: stats.total,
      icon: 'notifications',
      bg: colors.primarySoft,
      fg: colors.primary,
    },
    {
      key: 'completed',
      label: 'Completed',
      subtitle: 'Active & fully set up',
      value: stats.active,
      icon: 'checkmark-circle',
      bg: colors.successSoft,
      fg: colors.success,
    },
    {
      key: 'pending',
      label: 'Pending',
      subtitle: 'Needs info or paused',
      value: pendingCount,
      icon: 'time',
      bg: colors.warningSoft,
      fg: colors.warning,
    },
    {
      key: 'important',
      label: 'Important',
      subtitle: 'High priority alerts',
      value: stats.highPriority,
      icon: 'star',
      bg: colors.secondarySoft,
      fg: colors.secondary,
    },
  ];

  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <Pressable
          key={item.key}
          onPress={onCardPress ? () => onCardPress(item.key) : undefined}
          disabled={!onCardPress}
          style={({ pressed }) => [
            styles.tile,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              shadowColor: colors.cardShadow,
              opacity: pressed && onCardPress ? 0.82 : 1,
            },
          ]}
        >
          <View style={styles.topRow}>
            <View style={[styles.iconWrap, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={19} color={item.fg} />
            </View>
            <Text style={[styles.value, { color: item.fg, fontSize: scaleText(26) }]}>
              {item.value}
            </Text>
          </View>
          <View style={styles.copy}>
            <Text
              style={[typography.bodyMedium, { color: colors.text, fontWeight: '700', fontSize: scaleText(14) }]}
              numberOfLines={2}
            >
              {item.label}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted, fontSize: scaleText(12) }]}>
              {item.subtitle}
            </Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  tile: {
    width: '48%',
    flexGrow: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontWeight: '900',
  },
  copy: {
    gap: 2,
  },
});

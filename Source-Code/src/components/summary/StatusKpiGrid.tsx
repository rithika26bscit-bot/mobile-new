import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { StatusSummaryStats } from '../../types';

interface StatusKpiGridProps {
  stats: StatusSummaryStats;
}

export function StatusKpiGrid({ stats }: StatusKpiGridProps) {
  const { colors, scaleText } = useTheme();

  const items = [
    { label: 'Total Records', value: stats.total, bg: colors.primarySoft, fg: colors.primary },
    { label: 'Active & Ready', value: stats.active, bg: colors.successSoft, fg: colors.success },
    { label: 'Needs Info', value: stats.needsInfo, bg: colors.warningSoft, fg: colors.warning },
    { label: 'High Priority', value: stats.highPriority, bg: colors.secondarySoft, fg: colors.secondary },
  ];

  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <View
          key={item.label}
          style={[
            styles.tile,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.dotPill, { backgroundColor: item.bg }]}>
            <Text style={[styles.value, { color: item.fg, fontSize: scaleText(24) }]}>
              {item.value}
            </Text>
          </View>
          <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '700' }]}>
            {item.label}
          </Text>
        </View>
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
    gap: spacing.sm,
  },
  dotPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.md,
  },
  value: {
    fontWeight: '800',
  },
});

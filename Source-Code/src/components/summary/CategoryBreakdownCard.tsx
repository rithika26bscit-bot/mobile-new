import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { StatusSummaryStats } from '../../types';
import { AppCard } from '../common/AppCard';
import { ProgressBar } from '../common/ProgressBar';

interface CategoryBreakdownCardProps {
  stats: StatusSummaryStats;
}

export function CategoryBreakdownCard({ stats }: CategoryBreakdownCardProps) {
  const { colors } = useTheme();
  const barColors = [colors.primary, colors.secondary, colors.indigo, colors.info, colors.success];

  if (stats.byCategory.length === 0) {
    return (
      <AppCard>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          No categories yet
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>
          Add notification records to see how your alerts are distributed.
        </Text>
      </AppCard>
    );
  }

  return (
    <AppCard>
      <View style={styles.stack}>
        {stats.byCategory.map((item, index) => (
          <View key={item.category} style={styles.row}>
            <View style={styles.labelRow}>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>
                {item.category}
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted, fontWeight: '700' }]}>
                {item.count} ({item.percent}%)
              </Text>
            </View>
            <ProgressBar
              percent={item.percent}
              color={barColors[index % barColors.length]}
              height={8}
            />
          </View>
        ))}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
  row: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

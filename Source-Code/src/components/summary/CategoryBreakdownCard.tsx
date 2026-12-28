import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryColors, getCategoryMeta } from '../../constants/categories';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { RecordCategory, StatusSummaryStats } from '../../types';
import { AppCard } from '../common/AppCard';
import { ProgressBar } from '../common/ProgressBar';

interface CategoryBreakdownCardProps {
  stats: StatusSummaryStats;
  onCategoryPress?: (category: RecordCategory) => void;
}

export function CategoryBreakdownCard({
  stats,
  onCategoryPress,
}: CategoryBreakdownCardProps) {
  const { colors } = useTheme();

  if (stats.byCategory.length === 0) {
    return (
      <AppCard>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>
          No categories yet
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>
          Add notification records to see how your alerts are grouped by category.
        </Text>
      </AppCard>
    );
  }

  return (
    <AppCard>
      <View style={styles.stack}>
        {stats.byCategory.map((item) => {
          const meta = getCategoryMeta(item.category);
          const tone = getCategoryColors(item.category, colors);
          return (
            <Pressable
              key={item.category}
              onPress={onCategoryPress ? () => onCategoryPress(item.category) : undefined}
              disabled={!onCategoryPress}
              style={({ pressed }) => [styles.row, { opacity: pressed && onCategoryPress ? 0.78 : 1 }]}
            >
              <View style={styles.labelRow}>
                <View style={styles.leftLabel}>
                  <View style={[styles.iconDot, { backgroundColor: tone.bg }]}>
                    <Ionicons name={meta.icon} size={14} color={tone.fg} />
                  </View>
                  <Text style={[typography.bodyMedium, { color: colors.text }]}>
                    {item.category}
                  </Text>
                </View>
                <Text style={[typography.caption, { color: tone.fg, fontWeight: '800' }]}>
                  {item.count} ({item.percent}%)
                </Text>
              </View>
              <ProgressBar percent={item.percent} color={tone.stripe} height={8} />
            </Pressable>
          );
        })}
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
  leftLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconDot: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

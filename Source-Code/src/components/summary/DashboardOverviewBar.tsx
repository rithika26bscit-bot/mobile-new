import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { StatusSummaryStats } from '../../types';
import { AppCard } from '../common/AppCard';

interface DashboardOverviewBarProps {
  stats: StatusSummaryStats;
}

export function DashboardOverviewBar({ stats }: DashboardOverviewBarProps) {
  const { colors, scaleText } = useTheme();
  const pending = stats.needsInfo + stats.paused;
  const total = Math.max(stats.total, 1);

  const completedPct = stats.total > 0 ? Math.round((stats.active / total) * 100) : 0;
  const pendingPct = stats.total > 0 ? Math.round((pending / total) * 100) : 0;
  const importantPct = stats.total > 0 ? Math.round((stats.highPriority / total) * 100) : 0;

  return (
    <AppCard style={styles.card}>
      <View style={styles.header}>
        <Text style={[typography.bodyMedium, { color: colors.text, fontWeight: '700', fontSize: scaleText(15) }]}>
          Completion Progress
        </Text>
        <Text style={[typography.caption, { color: colors.primary, fontWeight: '800' }]}>
          {completedPct}% Completed
        </Text>
      </View>

      <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
        {stats.active > 0 ? (
          <View
            style={[
              styles.segment,
              { flex: stats.active, backgroundColor: colors.success },
            ]}
          />
        ) : null}
        {pending > 0 ? (
          <View
            style={[
              styles.segment,
              { flex: pending, backgroundColor: colors.warning },
            ]}
          />
        ) : null}
        {stats.archived > 0 ? (
          <View
            style={[
              styles.segment,
              { flex: stats.archived, backgroundColor: colors.indigo },
            ]}
          />
        ) : null}
      </View>

      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.success }]} />
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Completed {completedPct}%
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.warning }]} />
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Pending {pendingPct}%
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.secondary }]} />
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Important {importantPct}%
          </Text>
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: spacing.md,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  barTrack: {
    width: '100%',
    height: 12,
    borderRadius: radius.full,
    overflow: 'hidden',
    flexDirection: 'row',
    gap: 2,
  },
  segment: {
    height: '100%',
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
});

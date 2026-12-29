import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../src/components/common/AppCard';
import { Button } from '../src/components/common/Button';
import { ScreenContainer } from '../src/components/common/ScreenContainer';
import { SectionHeader } from '../src/components/common/SectionHeader';
import { CategoryBreakdownCard } from '../src/components/summary/CategoryBreakdownCard';
import { DashboardOverviewBar } from '../src/components/summary/DashboardOverviewBar';
import { DashboardMetricKey, StatusKpiGrid } from '../src/components/summary/StatusKpiGrid';
import { radius, spacing, typography } from '../src/constants/theme';
import { useAlertia } from '../src/context/AlertiaContext';
import { useTheme } from '../src/context/ThemeContext';
import { shareTextReport } from '../src/services/summaryExport';
import { buildSummaryReportText } from '../src/utils/summary';

export default function SummaryScreen() {
  const router = useRouter();
  const { colors, scaleText } = useTheme();
  const { records, settings, summaryStats } = useAlertia();

  const pendingRecords = records.filter(
    (r) => r.status === 'needs_info' || r.status === 'paused'
  );
  const completedRecords = records.filter((r) => r.status === 'active');
  const importantRecords = records.filter(
    (r) => r.priority === 'high' && r.status !== 'archived'
  );

  const pendingPct =
    summaryStats.total > 0
      ? Math.round((pendingRecords.length / summaryStats.total) * 100)
      : 0;
  const completedPct =
    summaryStats.total > 0
      ? Math.round((completedRecords.length / summaryStats.total) * 100)
      : 0;

  const handleCardPress = (key: DashboardMetricKey) => {
    const filterMap: Record<DashboardMetricKey, string> = {
      total: 'all',
      completed: 'active',
      pending: 'pending',
      important: 'important',
    };
    router.push({ pathname: '/(tabs)/records', params: { filter: filterMap[key] } });
  };

  const handleShare = () => {
    const report = buildSummaryReportText(records, settings.studentName);
    void shareTextReport('Alertia Notification Summary', report);
  };

  return (
    <ScreenContainer edges={['bottom']}>
      {/* Hero Summary Card */}
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <View style={[styles.heroOrb, { backgroundColor: colors.secondary }]} />
        <Text style={styles.heroEyebrow}>CURRENT STATUS SNAPSHOT</Text>
        <Text style={[styles.heroTitle, { fontSize: scaleText(28) }]}>
          {summaryStats.total} Total{' '}
          {summaryStats.total === 1 ? 'Notification' : 'Notifications'}
        </Text>
        <Text style={styles.heroSubtitle}>
          {completedPct}% Completed · {pendingPct}% Pending · {importantRecords.length} Important
        </Text>

        <View style={styles.heroStatsRow}>
          <View style={styles.heroMiniStat}>
            <Text style={styles.heroMiniValue}>{summaryStats.total}</Text>
            <Text style={styles.heroMiniLabel}>TOTAL</Text>
          </View>
          <View style={styles.heroMiniStat}>
            <Text style={styles.heroMiniValue}>{pendingRecords.length}</Text>
            <Text style={styles.heroMiniLabel}>PENDING</Text>
          </View>
          <View style={styles.heroMiniStat}>
            <Text style={styles.heroMiniValue}>{completedRecords.length}</Text>
            <Text style={styles.heroMiniLabel}>COMPLETED</Text>
          </View>
          <View style={styles.heroMiniStat}>
            <Text style={styles.heroMiniValue}>{importantRecords.length}</Text>
            <Text style={styles.heroMiniLabel}>IMPORTANT</Text>
          </View>
        </View>
      </View>

      {/* Main 4 KPI Cards (Total, Completed, Pending, Important) */}
      <SectionHeader title="Notification Summary" />
      <StatusKpiGrid stats={summaryStats} onCardPress={handleCardPress} />
      <DashboardOverviewBar stats={summaryStats} />

      {/* Category Distribution */}
      <SectionHeader title="By Category" />
      <CategoryBreakdownCard
        stats={summaryStats}
        onCategoryPress={(category) =>
          router.push({ pathname: '/(tabs)/records', params: { category } })
        }
      />

      {/* Quick Preview: Pending */}
      <SectionHeader
        title={`Pending Notifications (${pendingRecords.length})`}
        actionLabel={pendingRecords.length > 0 ? 'View All' : undefined}
        onAction={() => handleCardPress('pending')}
      />
      {pendingRecords.length > 0 ? (
        <AppCard tone="lavender" style={styles.listCard}>
          {pendingRecords.slice(0, 3).map((rec, idx) => (
            <Pressable
              key={rec.id}
              onPress={() =>
                router.push({ pathname: '/record/[id]', params: { id: rec.id } })
              }
              style={[
                styles.previewRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
              ]}
            >
              <View style={[styles.dotIcon, { backgroundColor: colors.warningSoft }]}>
                <Ionicons name="time-outline" size={16} color={colors.warning} />
              </View>
              <View style={styles.previewCopy}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                  {rec.title}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                  {rec.category}
                  {rec.scheduledDate ? ` · ${rec.scheduledDate}` : ''}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </AppCard>
      ) : (
        <AppCard tone="sky">
          <Text style={[typography.bodyMedium, { color: colors.success }]}>
            All caught up — zero pending notifications!
          </Text>
        </AppCard>
      )}

      {/* Quick Preview: Important */}
      <SectionHeader
        title={`Important Notifications (${importantRecords.length})`}
        actionLabel={importantRecords.length > 0 ? 'View All' : undefined}
        onAction={() => handleCardPress('important')}
      />
      {importantRecords.length > 0 ? (
        <AppCard style={styles.listCard}>
          {importantRecords.slice(0, 3).map((rec, idx) => (
            <Pressable
              key={rec.id}
              onPress={() =>
                router.push({ pathname: '/record/[id]', params: { id: rec.id } })
              }
              style={[
                styles.previewRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
              ]}
            >
              <View style={[styles.dotIcon, { backgroundColor: colors.secondarySoft }]}>
                <Ionicons name="star" size={16} color={colors.secondary} />
              </View>
              <View style={styles.previewCopy}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                  {rec.title}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                  {rec.category}
                  {rec.scheduledDate ? ` · ${rec.scheduledDate}` : ''}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </AppCard>
      ) : (
        <AppCard>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Star any notification to keep it highlighted here as Important.
          </Text>
        </AppCard>
      )}

      {/* Quick Preview: Completed */}
      <SectionHeader
        title={`Completed Notifications (${completedRecords.length})`}
        actionLabel={completedRecords.length > 0 ? 'View All' : undefined}
        onAction={() => handleCardPress('completed')}
      />
      {completedRecords.length > 0 ? (
        <AppCard style={styles.listCard}>
          {completedRecords.slice(0, 3).map((rec, idx) => (
            <Pressable
              key={rec.id}
              onPress={() =>
                router.push({ pathname: '/record/[id]', params: { id: rec.id } })
              }
              style={[
                styles.previewRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
              ]}
            >
              <View style={[styles.dotIcon, { backgroundColor: colors.successSoft }]}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              </View>
              <View style={styles.previewCopy}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                  {rec.title}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                  {rec.category}
                  {rec.scheduledDate ? ` · ${rec.scheduledDate}` : ''}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </AppCard>
      ) : (
        <AppCard>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            No completed notifications yet.
          </Text>
        </AppCard>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <Button
          title="Share Summary Report"
          icon="share-social-outline"
          variant="primary"
          size="lg"
          fullWidth
          onPress={handleShare}
        />
        <Button
          title="Open Saved Notifications"
          icon="albums-outline"
          variant="secondary"
          size="md"
          fullWidth
          onPress={() => router.push('/(tabs)/records')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    overflow: 'hidden',
    gap: spacing.xs + 2,
  },
  heroOrb: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    right: -55,
    top: -65,
    opacity: 0.72,
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.86)',
  },
  heroTitle: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.92)',
  },
  heroStatsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  heroMiniStat: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    gap: 2,
  },
  heroMiniValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  heroMiniLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.9)',
    letterSpacing: 0.4,
  },
  listCard: {
    padding: 0,
    overflow: 'hidden',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  dotIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewCopy: {
    flex: 1,
    gap: 2,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.xxl,
  },
});

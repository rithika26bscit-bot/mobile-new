import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Button } from '../../src/components/common/Button';
import { ProgressBar } from '../../src/components/common/ProgressBar';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SearchBar } from '../../src/components/common/SearchBar';
import { SectionHeader } from '../../src/components/common/SectionHeader';
import { RecordCard } from '../../src/components/records/RecordCard';
import { CategoryBreakdownCard } from '../../src/components/summary/CategoryBreakdownCard';
import { DashboardOverviewBar } from '../../src/components/summary/DashboardOverviewBar';
import { DashboardMetricKey, StatusKpiGrid } from '../../src/components/summary/StatusKpiGrid';
import { UpdateLogItem } from '../../src/components/updates/UpdateLogItem';
import { ROUTES } from '../../src/constants/routes';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { shareTextReport } from '../../src/services/summaryExport';
import { buildSummaryReportText } from '../../src/utils/summary';

function getGreetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const { colors, scaleText } = useTheme();
  const { records, updates, settings, summaryStats, toggleImportant } = useAlertia();
  const [searchQuery, setSearchQuery] = useState('');

  const matchingRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return records.filter((rec) => rec.title.toLowerCase().includes(q));
  }, [records, searchQuery]);

  const firstName = settings.studentName.trim().split(' ')[0];
  const welcomeTitle = firstName
    ? `${getGreetingPrefix()}, ${firstName}!`
    : 'Welcome to Alertia!';

  const handleShareSummary = () => {
    const report = buildSummaryReportText(records, settings.studentName);
    void shareTextReport('Alertia Status Summary', report);
  };

  const handleDashboardCardPress = (key: DashboardMetricKey) => {
    const filterMap: Record<DashboardMetricKey, string> = {
      total: 'all',
      completed: 'active',
      pending: 'pending',
      important: 'important',
    };
    router.push({ pathname: '/(tabs)/records', params: { filter: filterMap[key] } });
  };

  return (
    <ScreenContainer>
      {/* Friendly colourful blue-purple welcome header */}
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[typography.caption, { color: colors.secondary, fontWeight: '800' }]}>
            {settings.isLoggedIn && settings.userEmail
              ? `ALERTIA · ${settings.userEmail.toUpperCase()}`
              : 'ALERTIA HOME'}
          </Text>
          <Text style={[typography.display, { color: colors.text, fontSize: scaleText(26) }]}>
            {welcomeTitle}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted, fontSize: scaleText(13) }]}>
            Here is your notification summary for today.
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={() => router.push(ROUTES.PROFILE)}
            accessibilityLabel="Open profile"
            style={({ pressed }) => [
              styles.profileBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderStrong,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Ionicons name="person-outline" size={20} color={colors.secondary} />
          </Pressable>
          <Pressable
            onPress={() => router.push(ROUTES.RECORD_FORM)}
            accessibilityLabel="Add notification record"
            style={({ pressed }) => [
              styles.addBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.82 : 1 },
            ]}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </Pressable>
        </View>
      </View>

      {/* Quick title search bar */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Find notification by title..."
        style={styles.searchBar}
      />

      {searchQuery.trim().length > 0 ? (
        <View style={styles.searchResults}>
          <Text style={[typography.caption, { color: colors.indigo, fontWeight: '800' }]}>
            {matchingRecords.length}{' '}
            {matchingRecords.length === 1 ? 'RESULT' : 'RESULTS'} FOR &quot;
            {searchQuery.trim()}&quot;
          </Text>
          {matchingRecords.length > 0 ? (
            matchingRecords.map((rec) => (
              <RecordCard
                key={rec.id}
                record={rec}
                onPress={() =>
                  router.push({ pathname: '/record/[id]', params: { id: rec.id } })
                }
                onEdit={() =>
                  router.push({ pathname: '/record/form', params: { id: rec.id } })
                }
                onToggleImportant={() => toggleImportant(rec.id)}
              />
            ))
          ) : (
            <AppCard>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>
                No notifications matched that title
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>
                Try a shorter word or check the Saved tab for category filters.
              </Text>
            </AppCard>
          )}
        </View>
      ) : null}

      {/* Vibrant Blue-to-Purple Readiness Hero Card */}
      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <View style={[styles.heroAccentBubble, { backgroundColor: colors.secondary }]} />
        <View style={styles.heroTop}>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTag}>NEVER MISS AN IMPORTANT NOTIFICATION</Text>
            <Text style={[styles.heroPercent, { fontSize: scaleText(36) }]}>
              {summaryStats.readinessPercent}% Ready
            </Text>
            <Text style={styles.heroSub}>
              {summaryStats.checklistCompleted} of {summaryStats.checklistTotal} setup details completed across {summaryStats.total} records
            </Text>
          </View>
          <View style={styles.heroIconWrap}>
            <Ionicons name="notifications" size={30} color="#FFFFFF" />
          </View>
        </View>

        <View style={styles.heroBarWrap}>
          <View style={styles.heroBarTrack}>
            <View
              style={[
                styles.heroBarFill,
                { width: `${summaryStats.readinessPercent}%` },
              ]}
            />
          </View>
        </View>

        <View style={styles.heroActions}>
          <Button
            title="Full Summary"
            icon="pie-chart-outline"
            variant="white"
            size="sm"
            onPress={() => router.push(ROUTES.SUMMARY)}
            style={styles.heroBtn}
          />
          <Button
            title="Share Report"
            icon="share-social-outline"
            variant="purple"
            size="sm"
            onPress={handleShareSummary}
            style={styles.heroBtn}
          />
        </View>
      </View>

      <SectionHeader title="Notification Dashboard" />
      <StatusKpiGrid
        stats={summaryStats}
        onCardPress={handleDashboardCardPress}
      />
      <DashboardOverviewBar stats={summaryStats} />

      {/* Information needed to proceed highlight */}
      {summaryStats.attentionRecords.length > 0 ? (
        <>
          <SectionHeader
            title="Information Needed to Proceed"
            actionLabel="View Records"
            onAction={() => router.push('/(tabs)/records')}
          />
          <AppCard tone="lavender">
            <View style={styles.attentionHeader}>
              <View style={[styles.attIcon, { backgroundColor: colors.secondarySoft }]}>
                <Ionicons name="alert-circle" size={20} color={colors.secondary} />
              </View>
              <View style={styles.attCopy}>
                <Text style={[typography.bodyMedium, { color: colors.text, fontWeight: '700' }]}>
                  {summaryStats.attentionRecords.length} record{summaryStats.attentionRecords.length === 1 ? '' : 's'} need quick details
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  Tap any item below to finish its checklist.
                </Text>
              </View>
            </View>

            <View style={styles.attentionList}>
              {summaryStats.attentionRecords.slice(0, 3).map((rec) => {
                const missing = rec.checklist.filter((c) => !c.completed).length;
                return (
                  <Pressable
                    key={rec.id}
                    onPress={() =>
                      router.push({ pathname: '/record/[id]', params: { id: rec.id } })
                    }
                    style={[
                      styles.attentionRow,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={styles.attCopy}>
                      <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                        {rec.title}
                      </Text>
                      <Text style={[typography.caption, { color: colors.warning, fontWeight: '700' }]}>
                        {missing > 0
                          ? `${missing} checklist item${missing === 1 ? '' : 's'} remaining`
                          : 'Review status'}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.secondary} />
                  </Pressable>
                );
              })}
            </View>
          </AppCard>
        </>
      ) : null}

      <SectionHeader title="Records by Category" />
      <CategoryBreakdownCard
        stats={summaryStats}
        onCategoryPress={(category) =>
          router.push({ pathname: '/(tabs)/records', params: { category } })
        }
      />

      <SectionHeader
        title="Recent Updates"
        actionLabel={updates.length > 0 ? 'See All' : undefined}
        onAction={() => router.push('/(tabs)/updates')}
      />
      {updates.length > 0 ? (
        updates.slice(0, 3).map((entry) => (
          <UpdateLogItem
            key={entry.id}
            entry={entry}
            onPress={
              records.some((r) => r.id === entry.recordId)
                ? () =>
                    router.push({
                      pathname: '/record/[id]',
                      params: { id: entry.recordId },
                    })
                : undefined
            }
          />
        ))
      ) : (
        <AppCard>
          <ProgressBar percent={0} />
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.sm }]}>
            Updates appear automatically when you add or edit notification records.
          </Text>
        </AppCard>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  searchBar: {
    marginBottom: spacing.md,
  },
  searchResults: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  profileBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    overflow: 'hidden',
    gap: spacing.md,
  },
  heroAccentBubble: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    right: -50,
    top: -60,
    opacity: 0.72,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  heroCopy: {
    flex: 1,
    gap: 4,
  },
  heroTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: 'rgba(255,255,255,0.88)',
  },
  heroPercent: {
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 18,
  },
  heroIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBarWrap: {
    marginTop: 2,
  },
  heroBarTrack: {
    width: '100%',
    height: 9,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  heroBarFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: '#FFFFFF',
  },
  heroActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: 4,
  },
  heroBtn: {
    flex: 1,
  },
  attentionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  attIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attCopy: {
    flex: 1,
    gap: 2,
  },
  attentionList: {
    gap: spacing.sm,
  },
  attentionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
  },
});

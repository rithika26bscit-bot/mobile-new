import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { SearchBar } from '../../src/components/common/SearchBar';
import { RecordCard } from '../../src/components/records/RecordCard';
import { CATEGORY_LIST, getCategoryColors } from '../../src/constants/categories';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { RecordCategory, RecordStatus } from '../../src/types';

type FilterStatus = 'all' | RecordStatus | 'pending' | 'important';
type CategoryFilter = 'all' | RecordCategory;
type SortOption = 'newest' | 'priority' | 'date';

const FILTERS: {
  key: FilterStatus;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { key: 'all', label: 'All', icon: 'apps-outline' },
  { key: 'pending', label: 'Pending', icon: 'time-outline' },
  { key: 'active', label: 'Completed', icon: 'checkmark-circle-outline' },
  { key: 'important', label: 'Important', icon: 'star-outline' },
  { key: 'needs_info', label: 'Needs Info', icon: 'alert-circle-outline' },
  { key: 'paused', label: 'Paused', icon: 'pause-circle-outline' },
  { key: 'archived', label: 'Archived', icon: 'archive-outline' },
];

const SORT_OPTIONS: { key: SortOption; label: string }[] = [
  { key: 'newest', label: 'Newest' },
  { key: 'date', label: 'Date' },
  { key: 'priority', label: 'Priority' },
];

const PRIORITY_RANK = { high: 0, normal: 1, low: 2 } as const;

export default function SavedNotificationsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ filter?: string; category?: string }>();
  const { colors, scaleText } = useTheme();
  const { records, summaryStats, togglePendingCompleted, toggleImportant, deleteRecord } = useAlertia();

  const [filter, setFilter] = useState<FilterStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [search, setSearch] = useState('');

  const handleDeleteRecord = (id: string, title: string) => {
    Alert.alert(
      'Delete Notification?',
      `Are you sure you want to delete "${title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteRecord(id);
            Alert.alert('Deleted', `"${title}" has been removed from Alertia.`);
          },
        },
      ]
    );
  };

  useEffect(() => {
    const incoming = params.filter as FilterStatus | undefined;
    if (incoming && FILTERS.some((f) => f.key === incoming)) {
      setFilter(incoming);
      if (!params.category) {
        setCategoryFilter('all');
      }
    }
  }, [params.filter, params.category]);

  useEffect(() => {
    const incomingCat = params.category as CategoryFilter | undefined;
    if (
      incomingCat === 'all' ||
      (incomingCat && CATEGORY_LIST.some((c) => c.key === incomingCat))
    ) {
      setCategoryFilter(incomingCat);
      if (!params.filter) {
        setFilter('all');
      }
    }
  }, [params.category, params.filter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = records.filter((rec) => {
      if (categoryFilter !== 'all' && rec.category !== categoryFilter) {
        return false;
      }
      if (filter === 'pending') {
        if (rec.status !== 'needs_info' && rec.status !== 'paused') return false;
      } else if (filter === 'important') {
        if (rec.priority !== 'high' || rec.status === 'archived') return false;
      } else if (filter !== 'all' && rec.status !== filter) {
        return false;
      }
      if (!q) return true;
      return rec.title.toLowerCase().includes(q);
    });

    if (sortBy === 'priority') {
      return [...list].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    }
    if (sortBy === 'date') {
      return [...list].sort((a, b) => {
        const da = a.scheduledDate || '9999-12-31';
        const db = b.scheduledDate || '9999-12-31';
        return da.localeCompare(db);
      });
    }
    return [...list].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [records, filter, categoryFilter, search, sortBy]);

  const pendingCount = summaryStats.needsInfo + summaryStats.paused;

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[typography.display, { color: colors.text, fontSize: scaleText(27) }]}>
            Saved Notifications
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            All your organized alerts displayed in clean cards
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/record/form')}
          accessibilityLabel="Add new notification"
          style={({ pressed }) => [
            styles.addCircle,
            { backgroundColor: colors.secondary, opacity: pressed ? 0.82 : 1 },
          ]}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Interactive Blue-Purple Summary Filter Strip */}
      <View style={styles.stripRow}>
        <Pressable
          onPress={() => setFilter('all')}
          style={[
            styles.stripPill,
            {
              backgroundColor: colors.primarySoft,
              borderColor: filter === 'all' ? colors.primary : 'transparent',
            },
          ]}
        >
          <Text style={[typography.heading, { color: colors.primary }]}>{summaryStats.total}</Text>
          <Text style={[typography.micro, { color: colors.primaryDark }]}>ALL</Text>
        </Pressable>
        <Pressable
          onPress={() => setFilter('pending')}
          style={[
            styles.stripPill,
            {
              backgroundColor: colors.warningSoft,
              borderColor: filter === 'pending' ? colors.warning : 'transparent',
            },
          ]}
        >
          <Text style={[typography.heading, { color: colors.warning }]}>{pendingCount}</Text>
          <Text style={[typography.micro, { color: colors.warning }]}>PENDING</Text>
        </Pressable>
        <Pressable
          onPress={() => setFilter('active')}
          style={[
            styles.stripPill,
            {
              backgroundColor: colors.successSoft,
              borderColor: filter === 'active' ? colors.success : 'transparent',
            },
          ]}
        >
          <Text style={[typography.heading, { color: colors.success }]}>{summaryStats.active}</Text>
          <Text style={[typography.micro, { color: colors.success }]}>DONE</Text>
        </Pressable>
        <Pressable
          onPress={() => setFilter('important')}
          style={[
            styles.stripPill,
            {
              backgroundColor: colors.secondarySoft,
              borderColor: filter === 'important' ? colors.secondary : 'transparent',
            },
          ]}
        >
          <Text style={[typography.heading, { color: colors.secondary }]}>
            {summaryStats.highPriority}
          </Text>
          <Text style={[typography.micro, { color: colors.secondaryDark }]}>IMPORTANT</Text>
        </Pressable>
      </View>

      {/* Search bar (by title) */}
      <SearchBar
        value={search}
        onChangeText={setSearch}
        placeholder="Search notifications by title..."
        style={styles.searchBarSpacing}
      />

      {/* Primary & secondary status filter chips with live counts */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((opt) => {
          const active = filter === opt.key;
          const countMap: Record<FilterStatus, number> = {
            all: summaryStats.total,
            pending: pendingCount,
            active: summaryStats.active,
            important: summaryStats.highPriority,
            needs_info: summaryStats.needsInfo,
            paused: summaryStats.paused,
            archived: summaryStats.archived,
          };
          const chipColor =
            opt.key === 'pending'
              ? colors.warning
              : opt.key === 'active'
                ? colors.success
                : opt.key === 'important'
                  ? colors.secondary
                  : colors.primary;
          return (
            <Pressable
              key={opt.key}
              onPress={() => setFilter(opt.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? chipColor : colors.surface,
                  borderColor: active ? chipColor : colors.border,
                },
              ]}
            >
              <Ionicons
                name={opt.icon}
                size={14}
                color={active ? '#FFFFFF' : chipColor}
              />
              <Text
                style={[
                  typography.caption,
                  { color: active ? '#FFFFFF' : colors.text, fontWeight: '700' },
                ]}
              >
                {opt.label}
              </Text>
              <View
                style={[
                  styles.countBubble,
                  {
                    backgroundColor: active
                      ? 'rgba(255,255,255,0.28)'
                      : colors.surfaceMuted,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.micro,
                    { color: active ? '#FFFFFF' : colors.textSecondary },
                  ]}
                >
                  {countMap[opt.key]}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Category filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <Pressable
          onPress={() => setCategoryFilter('all')}
          style={[
            styles.catChip,
            {
              backgroundColor: categoryFilter === 'all' ? colors.secondary : colors.surface,
              borderColor: categoryFilter === 'all' ? colors.secondary : colors.border,
            },
          ]}
        >
          <Text
            style={[
              typography.caption,
              {
                color: categoryFilter === 'all' ? '#FFFFFF' : colors.textSecondary,
                fontWeight: '700',
              },
            ]}
          >
            All Categories
          </Text>
        </Pressable>
        {CATEGORY_LIST.map((cat) => {
          const active = categoryFilter === cat.key;
          const tone = getCategoryColors(cat.key, colors);
          return (
            <Pressable
              key={cat.key}
              onPress={() => setCategoryFilter(cat.key)}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? tone.stripe : colors.surface,
                  borderColor: active ? tone.stripe : colors.border,
                },
              ]}
            >
              <Ionicons
                name={cat.icon}
                size={14}
                color={active ? '#FFFFFF' : tone.fg}
              />
              <Text
                style={[
                  typography.caption,
                  { color: active ? '#FFFFFF' : colors.text, fontWeight: '700' },
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Sort bar */}
      <View style={styles.sortRow}>
        <Text style={[typography.caption, { color: colors.textMuted, fontWeight: '700' }]}>
          Showing {filtered.length} {filtered.length === 1 ? 'card' : 'cards'}
        </Text>
        <View style={styles.sortPills}>
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setSortBy(opt.key)}
                style={[
                  styles.sortBtn,
                  {
                    backgroundColor: active ? colors.indigoSoft : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.indigo : colors.textMuted, fontWeight: '700', fontSize: 12 },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Attractive Saved Notification Cards */}
      <View style={styles.list}>
        {filtered.length > 0 ? (
          filtered.map((rec) => (
            <RecordCard
              key={rec.id}
              record={rec}
              onPress={() =>
                router.push({ pathname: '/record/[id]', params: { id: rec.id } })
              }
              onEdit={() =>
                router.push({ pathname: '/record/form', params: { id: rec.id } })
              }
              onDelete={() => handleDeleteRecord(rec.id, rec.title)}
              onToggleImportant={() => toggleImportant(rec.id)}
              onQuickToggleComplete={() => togglePendingCompleted(rec.id)}
            />
          ))
        ) : (
          <EmptyState
            icon={search.trim() ? 'search-outline' : 'albums-outline'}
            title={
              records.length === 0
                ? 'No saved notifications yet'
                : 'No matching notifications'
            }
            description={
              records.length === 0
                ? 'Tap the + button to save your first notification with title, description, date, time, and category.'
                : search.trim()
                  ? `No notification titles matched "${search.trim()}".`
                  : 'Try switching filter chips or category.'
            }
            actionLabel={
              records.length === 0
                ? 'Add Notification'
                : 'Reset Filters'
            }
            onAction={
              records.length === 0
                ? () => router.push('/record/form')
                : () => {
                    setSearch('');
                    setFilter('all');
                    setCategoryFilter('all');
                  }
            }
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  headerText: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  stripPill: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  searchBarSpacing: {
    marginBottom: spacing.md,
  },
  filterRow: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  countBubble: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.full,
    minWidth: 20,
    alignItems: 'center',
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  sortPills: {
    flexDirection: 'row',
    gap: 4,
  },
  sortBtn: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  list: {
    marginTop: spacing.xs,
  },
});

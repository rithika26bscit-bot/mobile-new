import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { RecordCard } from '../../src/components/records/RecordCard';
import { CATEGORY_LIST, getCategoryColors } from '../../src/constants/categories';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { RecordCategory, RecordStatus } from '../../src/types';

type FilterStatus = 'all' | RecordStatus | 'pending' | 'important';
type CategoryFilter = 'all' | RecordCategory;
type SortOption = 'newest' | 'priority' | 'date';

const FILTERS: { key: FilterStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Completed' },
  { key: 'pending', label: 'Pending' },
  { key: 'important', label: 'Important' },
  { key: 'needs_info', label: 'Needs Info' },
  { key: 'paused', label: 'Paused' },
  { key: 'archived', label: 'Archived' },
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
  const { records, summaryStats, changeRecordStatus, deleteRecord } = useAlertia();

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
    }
  }, [params.filter]);

  useEffect(() => {
    const incomingCat = params.category as CategoryFilter | undefined;
    if (
      incomingCat === 'all' ||
      (incomingCat && CATEGORY_LIST.some((c) => c.key === incomingCat))
    ) {
      setCategoryFilter(incomingCat);
    }
  }, [params.category]);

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
      return (
        rec.title.toLowerCase().includes(q) ||
        (rec.description ?? '').toLowerCase().includes(q) ||
        rec.sourceApp.toLowerCase().includes(q) ||
        rec.category.toLowerCase().includes(q)
      );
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

      {/* Compact Blue-Purple Summary Strip */}
      <View style={styles.stripRow}>
        <View style={[styles.stripPill, { backgroundColor: colors.primarySoft }]}>
          <Text style={[typography.heading, { color: colors.primary }]}>{summaryStats.total}</Text>
          <Text style={[typography.micro, { color: colors.primaryDark }]}>TOTAL</Text>
        </View>
        <View style={[styles.stripPill, { backgroundColor: colors.successSoft }]}>
          <Text style={[typography.heading, { color: colors.success }]}>{summaryStats.active}</Text>
          <Text style={[typography.micro, { color: colors.success }]}>DONE</Text>
        </View>
        <View style={[styles.stripPill, { backgroundColor: colors.warningSoft }]}>
          <Text style={[typography.heading, { color: colors.warning }]}>{pendingCount}</Text>
          <Text style={[typography.micro, { color: colors.warning }]}>PENDING</Text>
        </View>
        <View style={[styles.stripPill, { backgroundColor: colors.secondarySoft }]}>
          <Text style={[typography.heading, { color: colors.secondary }]}>
            {summaryStats.highPriority}
          </Text>
          <Text style={[typography.micro, { color: colors.secondaryDark }]}>KEY</Text>
        </View>
      </View>

      {/* Search bar */}
      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search title, description, app, or category..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTERS.map((opt) => {
          const active = filter === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => setFilter(opt.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: active ? '#FFFFFF' : colors.textSecondary, fontWeight: '700' },
                ]}
              >
                {opt.label}
              </Text>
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
              onQuickToggleComplete={() =>
                changeRecordStatus(
                  rec.id,
                  rec.status === 'active' ? 'needs_info' : 'active'
                )
              }
            />
          ))
        ) : (
          <EmptyState
            icon="albums-outline"
            title={records.length === 0 ? 'No saved notifications yet' : 'No matching notifications'}
            description={
              records.length === 0
                ? 'Tap the + button to save your first notification with title, description, date, time, and category.'
                : 'Try another search term or switch filter chips.'
            }
            actionLabel={records.length === 0 ? 'Add Notification' : undefined}
            onAction={
              records.length === 0 ? () => router.push('/record/form') : undefined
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
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  filterRow: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  chip: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.full,
    borderWidth: 1,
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

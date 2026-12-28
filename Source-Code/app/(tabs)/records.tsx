import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { RecordCard } from '../../src/components/records/RecordCard';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { RecordStatus } from '../../src/types';

type FilterStatus = 'all' | RecordStatus | 'pending' | 'important';

const FILTERS: { key: FilterStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Completed' },
  { key: 'pending', label: 'Pending' },
  { key: 'important', label: 'Important' },
  { key: 'needs_info', label: 'Needs Info' },
  { key: 'paused', label: 'Paused' },
  { key: 'archived', label: 'Archived' },
];

export default function RecordsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ filter?: string }>();
  const { colors, scaleText } = useTheme();
  const { records } = useAlertia();

  const [filter, setFilter] = useState<FilterStatus>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const incoming = params.filter as FilterStatus | undefined;
    if (incoming && FILTERS.some((f) => f.key === incoming)) {
      setFilter(incoming);
    }
  }, [params.filter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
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
        rec.sourceApp.toLowerCase().includes(q) ||
        rec.category.toLowerCase().includes(q)
      );
    });
  }, [records, filter, search]);

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[typography.display, { color: colors.text, fontSize: scaleText(28) }]}>
            Records
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {records.length} organized notification {records.length === 1 ? 'record' : 'records'}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/record/form')}
          accessibilityLabel="Add new notification record"
          style={({ pressed }) => [
            styles.addCircle,
            { backgroundColor: colors.secondary, opacity: pressed ? 0.82 : 1 },
          ]}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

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
          placeholder="Search title, app, or category..."
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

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

      <View style={styles.list}>
        {filtered.length > 0 ? (
          filtered.map((rec) => (
            <RecordCard
              key={rec.id}
              record={rec}
              onPress={() =>
                router.push({ pathname: '/record/[id]', params: { id: rec.id } })
              }
            />
          ))
        ) : (
          <EmptyState
            icon="albums-outline"
            title={records.length === 0 ? 'No records yet' : 'No matching records'}
            description={
              records.length === 0
                ? 'Start organizing your alerts with clear, guided fields so you never miss an important notification.'
                : 'Try another search term or status filter.'
            }
            actionLabel={records.length === 0 ? 'Add First Record' : undefined}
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
    marginBottom: spacing.lg,
  },
  headerText: {
    flex: 1,
  },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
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
    paddingBottom: spacing.lg,
  },
  chip: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  list: {
    marginTop: spacing.xs,
  },
});

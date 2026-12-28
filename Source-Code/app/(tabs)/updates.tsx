import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { UpdateLogItem } from '../../src/components/updates/UpdateLogItem';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { UpdateLogType } from '../../src/types';

type FilterType = 'all' | UpdateLogType;

const FILTERS: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'created', label: 'Created' },
  { key: 'updated', label: 'Edited' },
  { key: 'status', label: 'Status' },
  { key: 'checklist', label: 'Checklist' },
];

export default function UpdatesScreen() {
  const router = useRouter();
  const { colors, scaleText } = useTheme();
  const { records, updates, clearUpdates } = useAlertia();
  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return updates;
    return updates.filter((entry) => entry.type === filter);
  }, [updates, filter]);

  const handleClear = () => {
    Alert.alert('Clear Update History?', 'Remove all timeline entries from this device?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: clearUpdates },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View>
          <Text style={[typography.display, { color: colors.text, fontSize: scaleText(28) }]}>
            Updates
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Track every change you make over time
          </Text>
        </View>
        {updates.length > 0 ? (
          <Pressable onPress={handleClear} style={styles.clearBtn} hitSlop={8}>
            <Ionicons name="trash-outline" size={18} color={colors.danger} />
            <Text style={[typography.caption, { color: colors.danger, fontWeight: '700' }]}>
              Clear
            </Text>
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
                  backgroundColor: active ? colors.secondary : colors.surface,
                  borderColor: active ? colors.secondary : colors.border,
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

      {filtered.length > 0 ? (
        filtered.map((entry) => (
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
        <EmptyState
          icon="time-outline"
          title="No updates recorded yet"
          description="Whenever you create a record, update details, or check off items, Alertia logs it here automatically."
        />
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
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
});

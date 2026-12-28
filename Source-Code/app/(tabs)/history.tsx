import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { AlertHistoryItem } from '../../src/components/history/AlertHistoryItem';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { AlertType } from '../../src/types';

type FilterOption = 'all' | AlertType;

const FILTERS: { key: FilterOption; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'sos', label: 'SOS' },
  { key: 'checkin', label: 'Check-Ins' },
  { key: 'timer', label: 'Timers' },
  { key: 'location_share', label: 'Shared' },
];

export default function HistoryScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { alerts, clearHistory, triggerHaptic } = useAlertia();
  const [filter, setFilter] = useState<FilterOption>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return alerts;
    return alerts.filter((item) => item.type === filter);
  }, [alerts, filter]);

  const handleClear = () => {
    const nonActiveCount = alerts.filter((a) => a.status !== 'active').length;
    if (nonActiveCount === 0) return;

    Alert.alert(
      'Clear History?',
      `Delete ${nonActiveCount} past alert ${nonActiveCount === 1 ? 'record' : 'records'} from this device? Active alerts will be kept.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            triggerHaptic('warning');
            clearHistory();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View>
          <Text style={[typography.display, { color: colors.text }]}>History</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {alerts.length} {alerts.length === 1 ? 'event' : 'events'} recorded offline
          </Text>
        </View>
        {alerts.some((a) => a.status !== 'active') ? (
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
              onPress={() => {
                triggerHaptic('light');
                setFilter(opt.key);
              }}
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
          filtered.map((item) => (
            <AlertHistoryItem
              key={item.id}
              alert={item}
              onPress={() =>
                router.push({ pathname: '/alert/[id]', params: { id: item.id } })
              }
            />
          ))
        ) : (
          <EmptyState
            icon="time-outline"
            title={filter === 'all' ? 'No alert activity yet' : 'No matching records'}
            description={
              filter === 'all'
                ? 'Whenever you trigger SOS, complete a safety timer, check in, or share your location, it will be logged here.'
                : 'Try switching filters to view other Alertia activity.'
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
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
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

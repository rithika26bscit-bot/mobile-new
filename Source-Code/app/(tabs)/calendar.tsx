import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Button } from '../../src/components/common/Button';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { RecordCard } from '../../src/components/records/RecordCard';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { NotificationRecord } from '../../src/types';

type ViewMode = 'selected' | 'upcoming' | 'all';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function recordMatchesDate(record: NotificationRecord, dateKey: string): boolean {
  if (record.scheduledDate === dateKey) return true;
  if (record.reminderEnabled && record.reminderDate === dateKey) return true;
  return false;
}

export default function CalendarScreen() {
  const router = useRouter();
  const { colors, scaleText } = useTheme();
  const {
    records,
    togglePendingCompleted,
    toggleImportant,
    deleteRecord,
  } = useAlertia();

  const today = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(today), [today]);

  const [displayYear, setDisplayYear] = useState(today.getFullYear());
  const [displayMonth, setDisplayMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [viewMode, setViewMode] = useState<ViewMode>('selected');

  // Map YYYY-MM-DD -> matching notifications
  const recordsByDate = useMemo(() => {
    const map = new Map<string, NotificationRecord[]>();
    for (const rec of records) {
      const keys = new Set<string>();
      if (rec.scheduledDate?.trim()) keys.add(rec.scheduledDate.trim());
      if (rec.reminderEnabled && rec.reminderDate?.trim()) keys.add(rec.reminderDate.trim());
      keys.forEach((key) => {
        const list = map.get(key) ?? [];
        list.push(rec);
        map.set(key, list);
      });
    }
    return map;
  }, [records]);

  // Build calendar cells (leading blanks + days of current month)
  const calendarCells = useMemo(() => {
    const firstDay = new Date(displayYear, displayMonth, 1).getDay();
    const daysInMonth = new Date(displayYear, displayMonth + 1, 0).getDate();
    const cells: ({ key: string; day: number; dateKey: string } | null)[] = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dt = new Date(displayYear, displayMonth, d);
      cells.push({ key: `day-${displayYear}-${displayMonth}-${d}`, day: d, dateKey: toDateKey(dt) });
    }
    return cells;
  }, [displayYear, displayMonth]);

  const displayedRecords = useMemo(() => {
    if (viewMode === 'all') {
      return [...records].sort((a, b) =>
        (a.scheduledDate || '9999-12-31').localeCompare(b.scheduledDate || '9999-12-31')
      );
    }
    if (viewMode === 'upcoming') {
      return records
        .filter((rec) => {
          const primary = rec.scheduledDate || (rec.reminderEnabled ? rec.reminderDate : '') || '';
          return primary >= todayKey;
        })
        .sort((a, b) =>
          (a.scheduledDate || a.reminderDate || '9999-12-31').localeCompare(
            b.scheduledDate || b.reminderDate || '9999-12-31'
          )
        );
    }
    return records.filter((rec) => recordMatchesDate(rec, selectedDate));
  }, [records, viewMode, selectedDate, todayKey]);

  const monthNotificationCount = useMemo(() => {
    const prefix = `${displayYear}-${String(displayMonth + 1).padStart(2, '0')}-`;
    let count = 0;
    recordsByDate.forEach((list, dateKey) => {
      if (dateKey.startsWith(prefix)) count += list.length;
    });
    return count;
  }, [recordsByDate, displayYear, displayMonth]);

  const handlePrevMonth = () => {
    if (displayMonth === 0) {
      setDisplayMonth(11);
      setDisplayYear((y) => y - 1);
    } else {
      setDisplayMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (displayMonth === 11) {
      setDisplayMonth(0);
      setDisplayYear((y) => y + 1);
    } else {
      setDisplayMonth((m) => m + 1);
    }
  };

  const handleJumpToday = () => {
    setDisplayYear(today.getFullYear());
    setDisplayMonth(today.getMonth());
    setSelectedDate(todayKey);
    setViewMode('selected');
  };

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

  const openAddForSelectedDate = () => {
    router.push({ pathname: '/record/form', params: { date: selectedDate } });
  };

  return (
    <ScreenContainer>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[typography.display, { color: colors.text, fontSize: scaleText(27) }]}>
            Calendar
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            View notifications and reminders by date
          </Text>
        </View>
        <Pressable
          onPress={handleJumpToday}
          style={[
            styles.todayBtn,
            { backgroundColor: colors.primarySoft, borderColor: colors.borderStrong },
          ]}
        >
          <Ionicons name="today-outline" size={16} color={colors.primary} />
          <Text style={[typography.caption, { color: colors.primaryDark, fontWeight: '800' }]}>
            Today
          </Text>
        </Pressable>
      </View>

      {/* Monthly Calendar Card */}
      <AppCard style={styles.calendarCard}>
        {/* Month switcher */}
        <View style={styles.monthBar}>
          <Pressable
            onPress={handlePrevMonth}
            hitSlop={8}
            accessibilityLabel="Previous month"
            style={[styles.navArrow, { backgroundColor: colors.surfaceMuted }]}
          >
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </Pressable>

          <View style={styles.monthTitleWrap}>
            <Text style={[typography.heading, { color: colors.text, fontSize: scaleText(18) }]}>
              {MONTH_NAMES[displayMonth]} {displayYear}
            </Text>
            <Text style={[typography.caption, { color: colors.secondary, fontWeight: '700' }]}>
              {monthNotificationCount} scheduled{' '}
              {monthNotificationCount === 1 ? 'alert' : 'alerts'} this month
            </Text>
          </View>

          <Pressable
            onPress={handleNextMonth}
            hitSlop={8}
            accessibilityLabel="Next month"
            style={[styles.navArrow, { backgroundColor: colors.surfaceMuted }]}
          >
            <Ionicons name="chevron-forward" size={20} color={colors.text} />
          </Pressable>
        </View>

        {/* Weekday headers */}
        <View style={styles.weekRow}>
          {WEEKDAYS.map((day) => (
            <Text
              key={day}
              style={[typography.micro, styles.weekdayLabel, { color: colors.textMuted }]}
            >
              {day}
            </Text>
          ))}
        </View>

        {/* Date grid */}
        <View style={styles.daysGrid}>
          {calendarCells.map((cell, idx) => {
            if (!cell) {
              return <View key={`blank-${idx}`} style={styles.dayCell} />;
            }

            const dayRecords = recordsByDate.get(cell.dateKey) ?? [];
            const isSelected = cell.dateKey === selectedDate;
            const isToday = cell.dateKey === todayKey;

            return (
              <Pressable
                key={cell.key}
                onPress={() => {
                  setSelectedDate(cell.dateKey);
                  setViewMode('selected');
                }}
                style={styles.dayCell}
              >
                <View
                  style={[
                    styles.dayBubble,
                    isToday &&
                      !isSelected && {
                        backgroundColor: colors.secondarySoft,
                        borderColor: colors.secondary,
                        borderWidth: 1.4,
                      },
                    isSelected && {
                      backgroundColor: colors.primary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      {
                        color: isSelected
                          ? '#FFFFFF'
                          : isToday
                            ? colors.secondary
                            : colors.text,
                        fontWeight: isSelected || isToday || dayRecords.length > 0 ? '800' : '500',
                      },
                    ]}
                  >
                    {cell.day}
                  </Text>
                </View>

                <View style={styles.dotRow}>
                  {dayRecords.slice(0, 3).map((rec) => {
                    const dotColor = isSelected
                      ? colors.primary
                      : rec.priority === 'high'
                        ? colors.secondary
                        : rec.status === 'active'
                          ? colors.success
                          : colors.warning;
                    return (
                      <View
                        key={rec.id}
                        style={[styles.dot, { backgroundColor: dotColor }]}
                      />
                    );
                  })}
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Dot legend */}
        <View style={[styles.legendRow, { borderTopColor: colors.border }]}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: colors.secondary }]} />
            <Text style={[typography.micro, { color: colors.textMuted }]}>IMPORTANT</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: colors.success }]} />
            <Text style={[typography.micro, { color: colors.textMuted }]}>COMPLETED</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: colors.warning }]} />
            <Text style={[typography.micro, { color: colors.textMuted }]}>PENDING</Text>
          </View>
        </View>
      </AppCard>

      {/* View Mode Pills */}
      <View style={styles.modeRow}>
        {(
          [
            { key: 'selected', label: 'Selected Day' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'all', label: 'All Dates' },
          ] as { key: ViewMode; label: string }[]
        ).map((opt) => {
          const active = viewMode === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => setViewMode(opt.key)}
              style={[
                styles.modePill,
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
      </View>

      {/* Section Heading + Quick Add */}
      <View style={styles.sectionRow}>
        <View style={styles.sectionCopy}>
          <Text style={[typography.heading, { color: colors.text, fontSize: scaleText(16) }]}>
            {viewMode === 'selected'
              ? formatReadableDate(selectedDate)
              : viewMode === 'upcoming'
                ? 'Upcoming Notifications'
                : 'All Scheduled Notifications'}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {displayedRecords.length}{' '}
            {displayedRecords.length === 1 ? 'notification' : 'notifications'}
          </Text>
        </View>

        <Button
          title="Add"
          icon="add"
          variant="primary"
          size="sm"
          onPress={openAddForSelectedDate}
        />
      </View>

      {/* Notification Cards */}
      {displayedRecords.length > 0 ? (
        displayedRecords.map((rec) => (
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
          icon="calendar-outline"
          title={
            viewMode === 'selected'
              ? 'No notifications on this date'
              : 'No matching scheduled dates'
          }
          description={
            viewMode === 'selected'
              ? `Nothing is scheduled for ${selectedDate}. Tap below to add a notification for this day.`
              : 'Add a date or reminder to your notifications to see them organized on the calendar.'
          }
          actionLabel="Add on This Date"
          onAction={openAddForSelectedDate}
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
  headerText: {
    flex: 1,
    gap: 2,
  },
  todayBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  calendarCard: {
    gap: spacing.md,
  },
  monthBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navArrow: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitleWrap: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekdayLabel: {
    width: '14.285%',
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.285%',
    alignItems: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  dayBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 6,
    gap: 3,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    borderTopWidth: 1,
    paddingTop: spacing.sm + 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  modePill: {
    flex: 1,
    height: 40,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  sectionCopy: {
    flex: 1,
    gap: 2,
  },
});

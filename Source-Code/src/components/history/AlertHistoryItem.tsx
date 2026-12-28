import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { AlertRecord } from '../../types';
import { formatRelativeTime } from '../../utils/format';
import { Badge, BadgeTone } from '../common/Badge';

interface AlertHistoryItemProps {
  alert: AlertRecord;
  onPress: () => void;
}

export function AlertHistoryItem({ alert, onPress }: AlertHistoryItemProps) {
  const { colors } = useTheme();

  const iconConfig: Record<
    AlertRecord['type'],
    { name: keyof typeof Ionicons.glyphMap; bg: string; fg: string }
  > = {
    sos: { name: 'warning', bg: colors.dangerSoft, fg: colors.danger },
    checkin: { name: 'checkmark-circle', bg: colors.successSoft, fg: colors.success },
    timer: { name: 'timer', bg: colors.warningSoft, fg: colors.warning },
    location_share: { name: 'location', bg: colors.infoSoft, fg: colors.info },
  };

  const statusTone: Record<AlertRecord['status'], BadgeTone> = {
    active: 'danger',
    resolved: 'success',
    cancelled: 'neutral',
  };

  const cfg = iconConfig[alert.type];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: alert.status === 'active' ? colors.danger : colors.border,
          opacity: pressed ? 0.78 : 1,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: cfg.bg }]}>
        <Ionicons name={cfg.name} size={22} color={cfg.fg} />
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]} numberOfLines={1}>
            {alert.title}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {formatRelativeTime(alert.timestamp)}
          </Text>
        </View>

        <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={2}>
          {alert.message}
        </Text>

        <View style={styles.metaRow}>
          <Badge label={alert.status} tone={statusTone[alert.status]} />
          {alert.location ? (
            <View style={styles.metaChip}>
              <Ionicons name="location-outline" size={13} color={colors.textMuted} />
              <Text style={[typography.caption, { color: colors.textMuted }]}>GPS</Text>
            </View>
          ) : null}
          {alert.contactsNotified.length > 0 ? (
            <View style={styles.metaChip}>
              <Ionicons name="people-outline" size={13} color={colors.textMuted} />
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {alert.contactsNotified.length}
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    marginTop: 2,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
});

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { UpdateLogEntry } from '../../types';
import { formatRelativeTime } from '../../utils/format';

interface UpdateLogItemProps {
  entry: UpdateLogEntry;
  onPress?: () => void;
}

export function UpdateLogItem({ entry, onPress }: UpdateLogItemProps) {
  const { colors, scaleText } = useTheme();

  const iconMap: Record<
    UpdateLogEntry['type'],
    { name: keyof typeof Ionicons.glyphMap; bg: string; fg: string }
  > = {
    created: { name: 'add-circle', bg: colors.primarySoft, fg: colors.primary },
    updated: { name: 'create', bg: colors.secondarySoft, fg: colors.secondary },
    status: { name: 'sync-circle', bg: colors.warningSoft, fg: colors.warning },
    checklist: { name: 'checkmark-done-circle', bg: colors.successSoft, fg: colors.success },
  };

  const cfg = iconMap[entry.type];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed && onPress ? 0.8 : 1,
        },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: cfg.bg }]}>
        <Ionicons name={cfg.name} size={20} color={cfg.fg} />
      </View>

      <View style={styles.body}>
        <View style={styles.top}>
          <Text
            style={[typography.bodyMedium, { color: colors.text, flex: 1, fontSize: scaleText(14) }]}
            numberOfLines={1}
          >
            {entry.recordTitle}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {formatRelativeTime(entry.timestamp)}
          </Text>
        </View>
        <Text style={[typography.caption, { color: colors.textSecondary, fontSize: scaleText(13) }]}>
          {entry.summary}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md + 2,
    gap: spacing.md,
    marginBottom: spacing.sm + 2,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 3,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});

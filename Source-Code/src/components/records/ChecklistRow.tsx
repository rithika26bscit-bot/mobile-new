import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { ChecklistItem } from '../../types';

interface ChecklistRowProps {
  item: ChecklistItem;
  onToggle: () => void;
}

export function ChecklistRow({ item, onToggle }: ChecklistRowProps) {
  const { colors, scaleText } = useTheme();

  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: item.completed }}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: item.completed ? colors.surfaceSky : colors.surface,
          borderColor: item.completed ? colors.borderStrong : colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.checkbox,
          {
            backgroundColor: item.completed ? colors.primary : 'transparent',
            borderColor: item.completed ? colors.primary : colors.borderStrong,
          },
        ]}
      >
        {item.completed ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
      </View>

      <View style={styles.copy}>
        <Text
          style={[
            typography.bodyMedium,
            {
              color: item.completed ? colors.textSecondary : colors.text,
              textDecorationLine: item.completed ? 'line-through' : 'none',
              fontSize: scaleText(14),
            },
          ]}
        >
          {item.label}
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted, fontSize: scaleText(12) }]}>
          {item.hint}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
});

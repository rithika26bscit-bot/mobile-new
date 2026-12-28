import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { EmergencyContact } from '../../types';
import { getInitials } from '../../utils/format';
import { AppCard } from '../common/AppCard';
import { Badge } from '../common/Badge';

interface ContactCardProps {
  contact: EmergencyContact;
  onCall: () => void;
  onMessage: () => void;
  onSetPrimary: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function ContactCard({
  contact,
  onCall,
  onMessage,
  onSetPrimary,
  onEdit,
  onDelete,
}: ContactCardProps) {
  const { colors } = useTheme();

  return (
    <AppCard style={styles.card}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.avatar,
            {
              backgroundColor: contact.isPrimary ? colors.primarySoft : colors.infoSoft,
            },
          ]}
        >
          <Text
            style={[
              typography.heading,
              { color: contact.isPrimary ? colors.primary : colors.info },
            ]}
          >
            {getInitials(contact.name)}
          </Text>
        </View>

        <View style={styles.info}>
          <View style={styles.nameRow}>
            <Text style={[typography.bodyMedium, { color: colors.text, flexShrink: 1 }]} numberOfLines={1}>
              {contact.name}
            </Text>
            {contact.isPrimary ? (
              <Badge label="Primary" tone="primary" style={styles.badge} />
            ) : null}
          </View>
          <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
            {contact.phone}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
            {contact.relationship}
          </Text>
        </View>
      </View>

      <View style={[styles.actionsRow, { borderTopColor: colors.border }]}>
        <Pressable
          onPress={onCall}
          style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          <Ionicons name="call-outline" size={18} color={colors.success} />
          <Text style={[typography.caption, { color: colors.success, fontWeight: '700' }]}>
            Call
          </Text>
        </Pressable>

        <Pressable
          onPress={onMessage}
          style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          <Ionicons name="chatbubble-outline" size={17} color={colors.info} />
          <Text style={[typography.caption, { color: colors.info, fontWeight: '700' }]}>
            SMS
          </Text>
        </Pressable>

        {!contact.isPrimary ? (
          <Pressable
            onPress={onSetPrimary}
            style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
          >
            <Ionicons name="star-outline" size={17} color={colors.warning} />
            <Text style={[typography.caption, { color: colors.warning, fontWeight: '700' }]}>
              Primary
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={onEdit}
          accessibilityLabel={`Edit ${contact.name}`}
          style={({ pressed }) => [styles.iconOnlyBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
        </Pressable>

        <Pressable
          onPress={onDelete}
          accessibilityLabel={`Delete ${contact.name}`}
          style={({ pressed }) => [styles.iconOnlyBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
        </Pressable>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingHorizontal: spacing.sm,
    height: 46,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: '100%',
  },
  iconOnlyBtn: {
    width: 40,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
});

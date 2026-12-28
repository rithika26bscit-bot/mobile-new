import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { Coordinates } from '../../types';
import { formatCoordinates, formatRelativeTime } from '../../utils/format';
import { AppCard } from '../common/AppCard';

interface LocationBannerProps {
  location: Coordinates | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onShare: () => void;
}

export function LocationBanner({
  location,
  loading,
  error,
  onRefresh,
  onShare,
}: LocationBannerProps) {
  const { colors } = useTheme();

  return (
    <AppCard style={styles.card}>
      <View style={styles.row}>
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: location ? colors.successSoft : colors.infoSoft,
            },
          ]}
        >
          <Ionicons
            name={location ? 'location' : 'locate'}
            size={20}
            color={location ? colors.success : colors.info}
          />
        </View>
        <View style={styles.content}>
          <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
            {loading
              ? 'Locating device...'
              : location
                ? location.address ?? 'GPS Coordinates Ready'
                : 'Location not captured yet'}
          </Text>
          <Text style={[typography.caption, { color: error ? colors.danger : colors.textMuted }]} numberOfLines={2}>
            {loading
              ? 'Acquiring satellite or network position'
              : location
                ? `${formatCoordinates(location)} · ${formatRelativeTime(location.updatedAt)}`
                : error ?? 'Tap refresh to attach live GPS coordinates to alerts'}
          </Text>
        </View>
      </View>

      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <Pressable
          onPress={onRefresh}
          disabled={loading}
          style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.info} />
          ) : (
            <Ionicons name="refresh" size={16} color={colors.info} />
          )}
          <Text style={[typography.caption, styles.actionLabel, { color: colors.info }]}>
            {loading ? 'Updating' : 'Refresh GPS'}
          </Text>
        </Pressable>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <Pressable
          onPress={onShare}
          style={({ pressed }) => [styles.actionBtn, { opacity: pressed ? 0.65 : 1 }]}
        >
          <Ionicons name="share-social-outline" size={16} color={colors.text} />
          <Text style={[typography.caption, styles.actionLabel, { color: colors.text }]}>
            Share Location
          </Text>
        </Pressable>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
    gap: 2,
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    height: 44,
    alignItems: 'center',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  actionLabel: {
    marginLeft: spacing.xs + 2,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 22,
  },
});

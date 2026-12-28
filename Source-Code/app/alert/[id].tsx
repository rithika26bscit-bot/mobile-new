import React from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppCard } from '../../src/components/common/AppCard';
import { Badge, BadgeTone } from '../../src/components/common/Badge';
import { Button } from '../../src/components/common/Button';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import { shareAlertMessage } from '../../src/services/communication';
import { AlertRecord } from '../../src/types';
import { buildMapsUrl, formatCoordinates, formatFullDateTime } from '../../src/utils/format';

export default function AlertDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const { alerts, resolveAlert, deleteAlert, triggerHaptic } = useAlertia();

  const alert = alerts.find((item) => item.id === id);
  const alertLocation = alert?.location ?? null;

  if (!alert) {
    return (
      <ScreenContainer edges={['bottom']}>
        <EmptyState
          icon="alert-circle-outline"
          title="Alert not found"
          description="This alert record may have been cleared from your device."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </ScreenContainer>
    );
  }

  const toneMap: Record<AlertRecord['status'], BadgeTone> = {
    active: 'danger',
    resolved: 'success',
    cancelled: 'neutral',
  };

  const handleDelete = () => {
    Alert.alert('Delete Alert Record?', 'This removes the entry from your local history.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteAlert(alert.id);
          triggerHaptic('warning');
          router.back();
        },
      },
    ]);
  };

  return (
    <ScreenContainer edges={['bottom']}>
      <AppCard>
        <View style={styles.headerRow}>
          <Badge label={alert.status} tone={toneMap[alert.status]} />
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {alert.type.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
        <Text style={[typography.title, { color: colors.text, marginTop: spacing.md }]}>
          {alert.title}
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: 4 }]}>
          {formatFullDateTime(alert.timestamp)}
        </Text>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <Text style={[typography.body, { color: colors.textSecondary }]}>{alert.message}</Text>

        {alert.notes ? (
          <View style={[styles.noteBox, { backgroundColor: colors.surfaceMuted }]}>
            <Text style={[typography.caption, { color: colors.textMuted, fontWeight: '700' }]}>
              RESOLUTION NOTE
            </Text>
            <Text style={[typography.body, { color: colors.text, marginTop: 2 }]}>
              {alert.notes}
            </Text>
          </View>
        ) : null}
      </AppCard>

      <AppCard style={styles.mt}>
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={20} color={colors.info} />
          <View style={styles.metaCopy}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Location Snapshot</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {alert.location
                ? `${alert.location.address ? `${alert.location.address}\n` : ''}${formatCoordinates(alert.location)}`
                : 'No GPS coordinates captured'}
            </Text>
          </View>
        </View>
        {alertLocation ? (
          <Button
            title="Open in Maps"
            icon="map-outline"
            variant="secondary"
            size="sm"
            onPress={() => void Linking.openURL(buildMapsUrl(alertLocation))}
            style={styles.mtSm}
          />
        ) : null}
      </AppCard>

      <AppCard style={styles.mt}>
        <View style={styles.metaRow}>
          <Ionicons name="people-outline" size={20} color={colors.primary} />
          <View style={styles.metaCopy}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Contacts Included</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {alert.contactsNotified.length > 0
                ? alert.contactsNotified.join(', ')
                : 'No contacts linked to this event'}
            </Text>
          </View>
        </View>
      </AppCard>

      <View style={styles.actions}>
        {alert.status === 'active' ? (
          <Button
            title="Mark as Safe / Resolved"
            icon="checkmark-circle"
            variant="success"
            fullWidth
            onPress={() => {
              resolveAlert(alert.id, 'Resolved from alert detail view.');
              triggerHaptic('success');
            }}
          />
        ) : null}

        <Button
          title="Share Alert Details"
          icon="share-social-outline"
          variant="primary"
          fullWidth
          onPress={() => void shareAlertMessage(alert.title, alert.message)}
        />

        <Button
          title="Delete Record"
          icon="trash-outline"
          variant="danger"
          fullWidth
          onPress={handleDelete}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  divider: {
    height: 1,
    marginVertical: spacing.lg,
  },
  noteBox: {
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  metaCopy: {
    flex: 1,
    gap: 2,
  },
  mt: {
    marginTop: spacing.md,
  },
  mtSm: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});

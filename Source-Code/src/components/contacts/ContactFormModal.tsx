import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RELATIONSHIP_OPTIONS } from '../../constants/defaults';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { EmergencyContact } from '../../types';
import { isValidPhoneNumber } from '../../utils/format';
import { Button } from '../common/Button';

interface ContactFormModalProps {
  visible: boolean;
  editingContact: EmergencyContact | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }) => void;
}

export function ContactFormModal({
  visible,
  editingContact,
  onClose,
  onSave,
}: ContactFormModalProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState<string>('Family');
  const [isPrimary, setIsPrimary] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setName(editingContact?.name ?? '');
      setPhone(editingContact?.phone ?? '');
      setRelationship(editingContact?.relationship ?? 'Family');
      setIsPrimary(editingContact?.isPrimary ?? false);
      setError(null);
    }
  }, [visible, editingContact]);

  const handleSubmit = () => {
    if (name.trim().length < 2) {
      setError('Please enter the contact name.');
      return;
    }
    if (!isValidPhoneNumber(phone)) {
      setError('Please enter a valid phone number.');
      return;
    }
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      relationship,
      isPrimary,
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
      >
        <View style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.header}>
            <Text style={[typography.title, { color: colors.text }]}>
              {editingContact ? 'Edit Contact' : 'Add Trusted Contact'}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Full Name
            </Text>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (error) setError(null);
              }}
              placeholder="e.g. Priya Sharma"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                },
              ]}
            />

            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Phone Number
            </Text>
            <TextInput
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                if (error) setError(null);
              }}
              placeholder="e.g. +91 98765 43210"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                },
              ]}
            />

            <Text style={[typography.caption, styles.label, { color: colors.textSecondary }]}>
              Relationship
            </Text>
            <View style={styles.chipRow}>
              {RELATIONSHIP_OPTIONS.map((option) => {
                const selected = relationship === option;
                return (
                  <Pressable
                    key={option}
                    onPress={() => setRelationship(option)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: selected ? colors.primarySoft : colors.surfaceMuted,
                        borderColor: selected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: selected ? colors.primary : colors.textSecondary, fontWeight: '700' },
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View
              style={[
                styles.switchRow,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
            >
              <View style={styles.switchText}>
                <Text style={[typography.bodyMedium, { color: colors.text }]}>
                  Primary Emergency Contact
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  Shown first for one-tap SOS calls and alerts
                </Text>
              </View>
              <Switch
                value={isPrimary}
                onValueChange={setIsPrimary}
                trackColor={{ false: colors.borderStrong, true: colors.primary }}
                thumbColor="#FFFFFF"
              />
            </View>

            {error ? (
              <Text style={[typography.caption, styles.errorText, { color: colors.danger }]}>
                {error}
              </Text>
            ) : null}

            <View style={styles.footer}>
              <Button title="Cancel" onPress={onClose} variant="secondary" style={styles.footerBtn} />
              <Button
                title={editingContact ? 'Save Changes' : 'Save Contact'}
                onPress={handleSubmit}
                style={styles.footerBtn}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    borderTopWidth: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  label: {
    fontWeight: '700',
    marginBottom: spacing.xs + 2,
    marginTop: spacing.md,
  },
  input: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md + 2,
    fontSize: 15,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 3,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  switchText: {
    flex: 1,
    gap: 2,
  },
  errorText: {
    marginTop: spacing.md,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  footerBtn: {
    flex: 1,
  },
});

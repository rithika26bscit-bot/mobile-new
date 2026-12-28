import React, { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../src/components/common/Button';
import { EmptyState } from '../../src/components/common/EmptyState';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { ContactCard } from '../../src/components/contacts/ContactCard';
import { ContactFormModal } from '../../src/components/contacts/ContactFormModal';
import { radius, spacing, typography } from '../../src/constants/theme';
import { useAlertia } from '../../src/context/AlertiaContext';
import { useTheme } from '../../src/context/ThemeContext';
import {
  callPhoneNumber,
  composeEmergencyMessage,
  sendSmsToContacts,
} from '../../src/services/communication';
import { EmergencyContact } from '../../src/types';

export default function ContactsScreen() {
  const { colors } = useTheme();
  const {
    contacts,
    settings,
    location,
    addContact,
    updateContact,
    deleteContact,
    setPrimaryContact,
    triggerHaptic,
  } = useAlertia();

  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<EmergencyContact | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContacts = useMemo(() => {
    const ordered = [...contacts].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ordered;
    return ordered.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.relationship.toLowerCase().includes(q)
    );
  }, [contacts, searchQuery]);

  const handleOpenAdd = () => {
    setEditing(null);
    setModalVisible(true);
  };

  const handleOpenEdit = (contact: EmergencyContact) => {
    setEditing(contact);
    setModalVisible(true);
  };

  const handleSave = (data: {
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }) => {
    if (editing) {
      updateContact(editing.id, data);
    } else {
      addContact(data);
    }
    triggerHaptic('success');
  };

  const handleDelete = (contact: EmergencyContact) => {
    Alert.alert(
      'Remove Contact?',
      `Remove ${contact.name} from your emergency contacts?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            deleteContact(contact.id);
            triggerHaptic('warning');
          },
        },
      ]
    );
  };

  const handleMessageAll = () => {
    const body = composeEmergencyMessage(
      'Hi, just checking in using Alertia. Please keep this number handy.',
      settings,
      location
    );
    void sendSmsToContacts(contacts, body);
  };

  return (
    <ScreenContainer>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={[typography.display, { color: colors.text }]}>Contacts</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {contacts.length} trusted {contacts.length === 1 ? 'person' : 'people'} saved locally
          </Text>
        </View>
        <Pressable
          onPress={handleOpenAdd}
          accessibilityLabel="Add contact"
          style={({ pressed }) => [
            styles.addCircle,
            { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </Pressable>
      </View>

      {contacts.length > 2 ? (
        <View
          style={[
            styles.searchWrap,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search contacts..."
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {searchQuery ? (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {contacts.length > 1 ? (
        <Button
          title={`SMS All (${contacts.length})`}
          icon="chatbubbles-outline"
          variant="secondary"
          fullWidth
          onPress={handleMessageAll}
          style={styles.broadcastBtn}
        />
      ) : null}

      <View style={styles.list}>
        {filteredContacts.length > 0 ? (
          filteredContacts.map((contact) => (
            <ContactCard
              key={contact.id}
              contact={contact}
              onCall={() => {
                triggerHaptic('medium');
                void callPhoneNumber(contact.phone, contact.name);
              }}
              onMessage={() => {
                triggerHaptic('light');
                const body = composeEmergencyMessage(
                  settings.customMessage,
                  settings,
                  location
                );
                void sendSmsToContacts([contact], body);
              }}
              onSetPrimary={() => {
                triggerHaptic('success');
                setPrimaryContact(contact.id);
              }}
              onEdit={() => handleOpenEdit(contact)}
              onDelete={() => handleDelete(contact)}
            />
          ))
        ) : contacts.length === 0 ? (
          <EmptyState
            icon="people-outline"
            title="No emergency contacts yet"
            description="Add family members, friends, or caregivers so you can reach them instantly in an emergency."
            actionLabel="Add First Contact"
            onAction={handleOpenAdd}
          />
        ) : (
          <EmptyState
            icon="search-outline"
            title="No matches found"
            description={`No emergency contacts matched "${searchQuery}".`}
          />
        )}
      </View>

      <ContactFormModal
        visible={modalVisible}
        editingContact={editing}
        onClose={() => setModalVisible(false)}
        onSave={handleSave}
      />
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
  },
  addCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  broadcastBtn: {
    marginBottom: spacing.lg,
  },
  list: {
    marginTop: spacing.xs,
  },
});

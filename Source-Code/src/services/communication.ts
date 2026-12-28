import { Alert, Linking, Platform, Share } from 'react-native';
import { AppSettings, Coordinates, EmergencyContact } from '../types';
import { buildMapsUrl, formatCoordinates, sanitizePhoneNumber } from '../utils/format';

export function composeEmergencyMessage(
  baseMessage: string,
  settings: AppSettings,
  location: Coordinates | null
): string {
  const lines: string[] = [baseMessage.trim()];

  if (settings.profile.name.trim()) {
    lines.push(`From: ${settings.profile.name.trim()}`);
  }

  if (settings.profile.bloodGroup.trim()) {
    lines.push(`Blood Group: ${settings.profile.bloodGroup.trim()}`);
  }

  if (settings.profile.medicalNotes.trim()) {
    lines.push(`Medical Note: ${settings.profile.medicalNotes.trim()}`);
  }

  if (settings.includeLocation && location) {
    lines.push(`Location: ${location.address ? `${location.address} ` : ''}(${formatCoordinates(location)})`);
    lines.push(`Map: ${buildMapsUrl(location)}`);
  }

  return lines.join('\n');
}

export async function callPhoneNumber(phone: string, label?: string): Promise<boolean> {
  const sanitized = sanitizePhoneNumber(phone);
  if (!sanitized) {
    Alert.alert('Invalid Number', 'No valid phone number is available to call.');
    return false;
  }

  const url = `tel:${sanitized}`;
  try {
    const canOpen = await Linking.canOpenURL(url);
    if (!canOpen) {
      Alert.alert(
        'Dialer Unavailable',
        `Unable to open phone dialer for ${label ?? sanitized}.`
      );
      return false;
    }
    await Linking.openURL(url);
    return true;
  } catch {
    Alert.alert('Call Failed', `Could not initiate call to ${label ?? sanitized}.`);
    return false;
  }
}

export async function sendSmsToContacts(
  contacts: EmergencyContact[],
  body: string
): Promise<boolean> {
  const phones = contacts
    .map((c) => sanitizePhoneNumber(c.phone))
    .filter((p) => p.length > 0);

  if (phones.length === 0) {
    Alert.alert('No Recipients', 'Add at least one emergency contact first.');
    return false;
  }

  const separator = Platform.OS === 'ios' ? ',' : ';';
  const recipients = phones.join(separator);
  const queryPrefix = Platform.OS === 'ios' ? '&' : '?';
  const url = `sms:${recipients}${queryPrefix}body=${encodeURIComponent(body)}`;

  try {
    await Linking.openURL(url);
    return true;
  } catch {
    Alert.alert('SMS Unavailable', 'Could not open your messaging app. Use Share instead.');
    return false;
  }
}

export async function shareAlertMessage(title: string, message: string): Promise<boolean> {
  try {
    await Share.share({
      title,
      message,
    });
    return true;
  } catch {
    return false;
  }
}

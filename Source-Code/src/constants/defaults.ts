import { AlertRecord, AppSettings, EmergencyContact, RegionPreset } from '../types';

export const STORAGE_KEYS = {
  CONTACTS: '@alertia/contacts',
  ALERTS: '@alertia/alerts',
  SETTINGS: '@alertia/settings',
} as const;

export const REGION_PRESETS: RegionPreset[] = [
  {
    id: 'india',
    name: 'India (112)',
    primaryNumber: '112',
    hotlines: [
      { id: 'in-112', label: 'National Emergency', number: '112', description: 'All-in-one emergency', icon: 'call' },
      { id: 'in-100', label: 'Police', number: '100', description: 'Law enforcement', icon: 'shield' },
      { id: 'in-108', label: 'Ambulance', number: '108', description: 'Medical emergency', icon: 'medical' },
      { id: 'in-101', label: 'Fire Service', number: '101', description: 'Fire & rescue', icon: 'flame' },
    ],
  },
  {
    id: 'global',
    name: 'Global / EU (112)',
    primaryNumber: '112',
    hotlines: [
      { id: 'gl-112', label: 'Emergency', number: '112', description: 'International GSM emergency', icon: 'call' },
      { id: 'gl-112-p', label: 'Police Dispatch', number: '112', description: 'Urgent safety threat', icon: 'shield' },
      { id: 'gl-112-m', label: 'Medical Aid', number: '112', description: 'Ambulance & EMS', icon: 'medical' },
      { id: 'gl-112-f', label: 'Fire Rescue', number: '112', description: 'Fire hazard response', icon: 'flame' },
    ],
  },
  {
    id: 'us',
    name: 'US / Canada (911)',
    primaryNumber: '911',
    hotlines: [
      { id: 'us-911', label: 'Emergency', number: '911', description: 'Police, Fire & EMS', icon: 'call' },
      { id: 'us-988', label: 'Crisis Line', number: '988', description: '24/7 crisis support', icon: 'medical' },
      { id: 'us-311', label: 'Non-Emergency', number: '311', description: 'Local city services', icon: 'shield' },
      { id: 'us-fire', label: 'Fire & Rescue', number: '911', description: 'Immediate fire response', icon: 'flame' },
    ],
  },
  {
    id: 'uk',
    name: 'United Kingdom (999)',
    primaryNumber: '999',
    hotlines: [
      { id: 'uk-999', label: 'Emergency', number: '999', description: 'Police, Ambulance & Fire', icon: 'call' },
      { id: 'uk-101', label: 'Police Non-Urgent', number: '101', description: 'Non-emergency reporting', icon: 'shield' },
      { id: 'uk-111', label: 'NHS Urgent Care', number: '111', description: 'Medical guidance', icon: 'medical' },
      { id: 'uk-fire', label: 'Fire Service', number: '999', description: 'Fire & rescue', icon: 'flame' },
    ],
  },
  {
    id: 'au',
    name: 'Australia (000)',
    primaryNumber: '000',
    hotlines: [
      { id: 'au-000', label: 'Triple Zero', number: '000', description: 'Police, Fire & Ambulance', icon: 'call' },
      { id: 'au-131444', label: 'Police Assist', number: '131444', description: 'Non-urgent police', icon: 'shield' },
      { id: 'au-health', label: 'Healthdirect', number: '1800022222', description: '24/7 health advice', icon: 'medical' },
      { id: 'au-ses', label: 'SES Storm/Flood', number: '132500', description: 'State Emergency Service', icon: 'flame' },
    ],
  },
];

export const DEFAULT_EMERGENCY_MESSAGE =
  'EMERGENCY: I need help right now. This alert was sent from Alertia. Please contact me or check my location immediately.';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  sosCountdownSeconds: 5,
  includeLocation: true,
  hapticsEnabled: true,
  vibrationPatternEnabled: true,
  regionId: 'india',
  customMessage: DEFAULT_EMERGENCY_MESSAGE,
  profile: {
    name: '',
    bloodGroup: '',
    medicalNotes: '',
  },
};

export const TIMER_PRESETS_MINUTES = [5, 15, 30, 60] as const;

export const RELATIONSHIP_OPTIONS = [
  'Family',
  'Partner',
  'Friend',
  'Roommate',
  'Colleague',
  'Neighbor',
  'Doctor',
] as const;

export const getSampleContacts = (): EmergencyContact[] => {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-contact-1',
      name: 'Priya Sharma',
      phone: '+91 98765 43210',
      relationship: 'Family',
      isPrimary: true,
      createdAt: now,
    },
    {
      id: 'sample-contact-2',
      name: 'Arjun Patel',
      phone: '+91 91234 56789',
      relationship: 'Friend',
      isPrimary: false,
      createdAt: now,
    },
  ];
};

export const getSampleAlerts = (): AlertRecord[] => {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const yesterday = new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString();
  return [
    {
      id: 'sample-alert-1',
      type: 'checkin',
      title: 'Safety Check-In',
      message: 'Reached home safely. All good!',
      status: 'resolved',
      timestamp: oneHourAgo,
      resolvedAt: oneHourAgo,
      location: null,
      contactsNotified: ['Priya Sharma'],
    },
    {
      id: 'sample-alert-2',
      type: 'timer',
      title: 'Evening Walk Timer Completed',
      message: 'Safety timer "Evening Walk" ended with safe check-in.',
      status: 'resolved',
      timestamp: yesterday,
      resolvedAt: yesterday,
      location: null,
      contactsNotified: [],
    },
  ];
};

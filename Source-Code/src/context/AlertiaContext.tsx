import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Vibration } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  DEFAULT_SETTINGS,
  getSampleAlerts,
  getSampleContacts,
  REGION_PRESETS,
} from '../constants/defaults';
import { fetchCurrentLocation } from '../services/location';
import {
  clearAllStorage,
  loadAlertiaSnapshot,
  saveAlerts,
  saveContacts,
  saveSettings,
} from '../services/storage';
import {
  AlertRecord,
  AlertStatus,
  AlertType,
  AppSettings,
  Coordinates,
  EmergencyContact,
  RegionPreset,
  SafetyTimerState,
} from '../types';
import { generateId } from '../utils/id';

const INITIAL_TIMER_STATE: SafetyTimerState = {
  isActive: false,
  isPaused: false,
  label: 'Safety Check-In',
  durationSeconds: 0,
  remainingSeconds: 0,
  startedAt: null,
  endsAt: null,
};

interface ContactInput {
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

interface AlertiaContextValue {
  isHydrated: boolean;
  contacts: EmergencyContact[];
  alerts: AlertRecord[];
  settings: AppSettings;
  activeRegion: RegionPreset;
  primaryContact: EmergencyContact | null;
  location: Coordinates | null;
  locationLoading: boolean;
  locationError: string | null;
  activeAlertId: string | null;
  activeAlert: AlertRecord | null;
  timer: SafetyTimerState;
  timerExpiredFlag: boolean;

  refreshLocation: () => Promise<Coordinates | null>;
  triggerHaptic: (kind?: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => void;

  addContact: (input: ContactInput) => EmergencyContact;
  updateContact: (id: string, input: ContactInput) => void;
  deleteContact: (id: string) => void;
  setPrimaryContact: (id: string) => void;

  createAlert: (params: {
    type: AlertType;
    title: string;
    message: string;
    status?: AlertStatus;
    location?: Coordinates | null;
    contactsNotified?: string[];
    notes?: string;
    makeActive?: boolean;
  }) => AlertRecord;
  resolveAlert: (id: string, notes?: string) => void;
  cancelAlert: (id: string) => void;
  deleteAlert: (id: string) => void;
  clearHistory: () => void;

  startSafetyTimer: (minutes: number, label: string) => void;
  pauseSafetyTimer: () => void;
  resumeSafetyTimer: () => void;
  extendSafetyTimer: (extraMinutes: number) => void;
  completeSafetyTimer: () => void;
  cancelSafetyTimer: () => void;
  clearTimerExpiredFlag: () => void;

  updateSettings: (partial: Partial<AppSettings>) => void;
  updateProfile: (partial: Partial<AppSettings['profile']>) => void;
  loadSampleData: () => void;
  resetAllData: () => Promise<void>;
}

const AlertiaContext = createContext<AlertiaContextValue | null>(null);

export function AlertiaProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [alerts, setAlerts] = useState<AlertRecord[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [location, setLocation] = useState<Coordinates | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [activeAlertId, setActiveAlertId] = useState<string | null>(null);
  const [timer, setTimer] = useState<SafetyTimerState>(INITIAL_TIMER_STATE);
  const [timerExpiredFlag, setTimerExpiredFlag] = useState(false);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const timerRef = useRef(timer);
  timerRef.current = timer;

  useEffect(() => {
    let mounted = true;
    (async () => {
      const snapshot = await loadAlertiaSnapshot();
      if (!mounted) return;
      setContacts(snapshot.contacts);
      setAlerts(snapshot.alerts);
      setSettings(snapshot.settings);
      const stillActive = snapshot.alerts.find((a) => a.status === 'active');
      if (stillActive) {
        setActiveAlertId(stillActive.id);
      }
      setIsHydrated(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    void saveContacts(contacts);
  }, [contacts, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void saveAlerts(alerts);
  }, [alerts, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    void saveSettings(settings);
  }, [settings, isHydrated]);

  useEffect(() => {
    if (!timer.isActive || timer.isPaused) return;

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (!prev.isActive || prev.isPaused) return prev;
        const nextRemaining = prev.remainingSeconds - 1;
        if (nextRemaining <= 0) {
          return {
            ...prev,
            isActive: false,
            isPaused: false,
            remainingSeconds: 0,
            endsAt: null,
          };
        }
        return {
          ...prev,
          remainingSeconds: nextRemaining,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timer.isActive, timer.isPaused]);

  const prevRemainingRef = useRef<number>(0);
  useEffect(() => {
    if (prevRemainingRef.current > 0 && timer.remainingSeconds === 0 && !timer.isActive && timer.startedAt) {
      setTimerExpiredFlag(true);
      if (settingsRef.current.vibrationPatternEnabled) {
        Vibration.vibrate([0, 400, 200, 400, 200, 400]);
      }
    }
    prevRemainingRef.current = timer.remainingSeconds;
  }, [timer.remainingSeconds, timer.isActive, timer.startedAt]);

  const triggerHaptic = useCallback(
    (kind: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light') => {
      if (!settingsRef.current.hapticsEnabled) return;
      try {
        switch (kind) {
          case 'light':
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            break;
          case 'medium':
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            break;
          case 'heavy':
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            break;
          case 'success':
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            break;
          case 'warning':
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            break;
          case 'error':
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            break;
        }
      } catch {
        // Haptics may be unsupported on emulators or web.
      }
    },
    []
  );

  const refreshLocation = useCallback(async (): Promise<Coordinates | null> => {
    setLocationLoading(true);
    setLocationError(null);
    const result = await fetchCurrentLocation();
    setLocationLoading(false);
    if (result.ok) {
      setLocation(result.coordinates);
      return result.coordinates;
    }
    setLocationError(result.message);
    return null;
  }, []);

  const addContact = useCallback((input: ContactInput): EmergencyContact => {
    const newContact: EmergencyContact = {
      id: generateId('contact'),
      name: input.name.trim(),
      phone: input.phone.trim(),
      relationship: input.relationship.trim() || 'Contact',
      isPrimary: input.isPrimary,
      createdAt: new Date().toISOString(),
    };
    setContacts((prev) => {
      const shouldBePrimary = input.isPrimary || prev.length === 0;
      const adjusted = shouldBePrimary
        ? prev.map((c) => ({ ...c, isPrimary: false }))
        : prev;
      return [{ ...newContact, isPrimary: shouldBePrimary }, ...adjusted];
    });
    return newContact;
  }, []);

  const updateContact = useCallback((id: string, input: ContactInput) => {
    setContacts((prev) =>
      prev.map((contact) => {
        if (contact.id === id) {
          return {
            ...contact,
            name: input.name.trim(),
            phone: input.phone.trim(),
            relationship: input.relationship.trim() || 'Contact',
            isPrimary: input.isPrimary,
          };
        }
        return input.isPrimary ? { ...contact, isPrimary: false } : contact;
      })
    );
  }, []);

  const deleteContact = useCallback((id: string) => {
    setContacts((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (remaining.length > 0 && !remaining.some((c) => c.isPrimary)) {
        return remaining.map((c, idx) => (idx === 0 ? { ...c, isPrimary: true } : c));
      }
      return remaining;
    });
  }, []);

  const setPrimaryContact = useCallback((id: string) => {
    setContacts((prev) =>
      prev.map((c) => ({ ...c, isPrimary: c.id === id }))
    );
  }, []);

  const createAlert = useCallback(
    (params: {
      type: AlertType;
      title: string;
      message: string;
      status?: AlertStatus;
      location?: Coordinates | null;
      contactsNotified?: string[];
      notes?: string;
      makeActive?: boolean;
    }): AlertRecord => {
      const now = new Date().toISOString();
      const status: AlertStatus = params.status ?? (params.makeActive ? 'active' : 'resolved');
      const record: AlertRecord = {
        id: generateId('alert'),
        type: params.type,
        title: params.title,
        message: params.message,
        status,
        timestamp: now,
        resolvedAt: status === 'resolved' ? now : undefined,
        location: params.location ?? null,
        contactsNotified: params.contactsNotified ?? [],
        notes: params.notes,
      };
      setAlerts((prev) => [record, ...prev]);
      if (params.makeActive) {
        setActiveAlertId(record.id);
      }
      return record;
    },
    []
  );

  const resolveAlert = useCallback((id: string, notes?: string) => {
    const resolvedAt = new Date().toISOString();
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id
          ? {
              ...alert,
              status: 'resolved',
              resolvedAt,
              notes: notes ?? alert.notes,
            }
          : alert
      )
    );
    setActiveAlertId((curr) => (curr === id ? null : curr));
    Vibration.cancel();
  }, []);

  const cancelAlert = useCallback((id: string) => {
    setAlerts((prev) =>
      prev.map((alert) =>
        alert.id === id
          ? {
              ...alert,
              status: 'cancelled',
              resolvedAt: new Date().toISOString(),
            }
          : alert
      )
    );
    setActiveAlertId((curr) => (curr === id ? null : curr));
    Vibration.cancel();
  }, []);

  const deleteAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    setActiveAlertId((curr) => (curr === id ? null : curr));
  }, []);

  const clearHistory = useCallback(() => {
    setAlerts((prev) => prev.filter((a) => a.status === 'active'));
  }, []);

  const startSafetyTimer = useCallback((minutes: number, label: string) => {
    const durationSeconds = Math.max(60, Math.round(minutes * 60));
    const startedAt = new Date();
    const endsAt = new Date(startedAt.getTime() + durationSeconds * 1000);
    setTimerExpiredFlag(false);
    setTimer({
      isActive: true,
      isPaused: false,
      label: label.trim() || 'Safety Check-In',
      durationSeconds,
      remainingSeconds: durationSeconds,
      startedAt: startedAt.toISOString(),
      endsAt: endsAt.toISOString(),
    });
  }, []);

  const pauseSafetyTimer = useCallback(() => {
    setTimer((prev) => (prev.isActive ? { ...prev, isPaused: true } : prev));
  }, []);

  const resumeSafetyTimer = useCallback(() => {
    setTimer((prev) => {
      if (!prev.isActive) return prev;
      const endsAt = new Date(Date.now() + prev.remainingSeconds * 1000).toISOString();
      return { ...prev, isPaused: false, endsAt };
    });
  }, []);

  const extendSafetyTimer = useCallback((extraMinutes: number) => {
    const addSeconds = Math.max(60, Math.round(extraMinutes * 60));
    setTimer((prev) => {
      if (!prev.isActive) return prev;
      const remainingSeconds = prev.remainingSeconds + addSeconds;
      const durationSeconds = prev.durationSeconds + addSeconds;
      const endsAt = new Date(Date.now() + remainingSeconds * 1000).toISOString();
      return { ...prev, durationSeconds, remainingSeconds, endsAt };
    });
  }, []);

  const completeSafetyTimer = useCallback(() => {
    const currentTimer = timerRef.current;
    if (currentTimer.startedAt) {
      const now = new Date().toISOString();
      const record: AlertRecord = {
        id: generateId('alert'),
        type: 'timer',
        title: `${currentTimer.label} — Checked In Safe`,
        message: `Completed safety timer "${currentTimer.label}" and confirmed safe.`,
        status: 'resolved',
        timestamp: now,
        resolvedAt: now,
        location,
        contactsNotified: [],
      };
      setAlerts((current) => [record, ...current]);
    }
    setTimer(INITIAL_TIMER_STATE);
    setTimerExpiredFlag(false);
    Vibration.cancel();
  }, [location]);

  const cancelSafetyTimer = useCallback(() => {
    setTimer(INITIAL_TIMER_STATE);
    setTimerExpiredFlag(false);
    Vibration.cancel();
  }, []);

  const clearTimerExpiredFlag = useCallback(() => {
    setTimerExpiredFlag(false);
    Vibration.cancel();
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const updateProfile = useCallback((partial: Partial<AppSettings['profile']>) => {
    setSettings((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...partial,
      },
    }));
  }, []);

  const loadSampleData = useCallback(() => {
    setContacts(getSampleContacts());
    setAlerts(getSampleAlerts());
    setActiveAlertId(null);
  }, []);

  const resetAllData = useCallback(async () => {
    Vibration.cancel();
    await clearAllStorage();
    setContacts([]);
    setAlerts([]);
    setSettings(DEFAULT_SETTINGS);
    setActiveAlertId(null);
    setTimer(INITIAL_TIMER_STATE);
    setTimerExpiredFlag(false);
    setLocation(null);
    setLocationError(null);
  }, []);

  const activeRegion = useMemo(
    () => REGION_PRESETS.find((r) => r.id === settings.regionId) ?? REGION_PRESETS[0],
    [settings.regionId]
  );

  const primaryContact = useMemo(
    () => contacts.find((c) => c.isPrimary) ?? contacts[0] ?? null,
    [contacts]
  );

  const activeAlert = useMemo(
    () => (activeAlertId ? alerts.find((a) => a.id === activeAlertId) ?? null : null),
    [activeAlertId, alerts]
  );

  const value = useMemo<AlertiaContextValue>(
    () => ({
      isHydrated,
      contacts,
      alerts,
      settings,
      activeRegion,
      primaryContact,
      location,
      locationLoading,
      locationError,
      activeAlertId,
      activeAlert,
      timer,
      timerExpiredFlag,
      refreshLocation,
      triggerHaptic,
      addContact,
      updateContact,
      deleteContact,
      setPrimaryContact,
      createAlert,
      resolveAlert,
      cancelAlert,
      deleteAlert,
      clearHistory,
      startSafetyTimer,
      pauseSafetyTimer,
      resumeSafetyTimer,
      extendSafetyTimer,
      completeSafetyTimer,
      cancelSafetyTimer,
      clearTimerExpiredFlag,
      updateSettings,
      updateProfile,
      loadSampleData,
      resetAllData,
    }),
    [
      isHydrated,
      contacts,
      alerts,
      settings,
      activeRegion,
      primaryContact,
      location,
      locationLoading,
      locationError,
      activeAlertId,
      activeAlert,
      timer,
      timerExpiredFlag,
      refreshLocation,
      triggerHaptic,
      addContact,
      updateContact,
      deleteContact,
      setPrimaryContact,
      createAlert,
      resolveAlert,
      cancelAlert,
      deleteAlert,
      clearHistory,
      startSafetyTimer,
      pauseSafetyTimer,
      resumeSafetyTimer,
      extendSafetyTimer,
      completeSafetyTimer,
      cancelSafetyTimer,
      clearTimerExpiredFlag,
      updateSettings,
      updateProfile,
      loadSampleData,
      resetAllData,
    ]
  );

  return <AlertiaContext.Provider value={value}>{children}</AlertiaContext.Provider>;
}

export function useAlertia(): AlertiaContextValue {
  const ctx = useContext(AlertiaContext);
  if (!ctx) {
    throw new Error('useAlertia must be used inside AlertiaProvider');
  }
  return ctx;
}

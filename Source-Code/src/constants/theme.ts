export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  onPrimary: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  warningSoft: string;
  success: string;
  successSoft: string;
  info: string;
  infoSoft: string;
  tabBar: string;
  tabBarBorder: string;
  tabInactive: string;
  overlay: string;
  cardShadow: string;
}

export const lightColors: ThemeColors = {
  background: '#F5F7FA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EDF1F5',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  primary: '#DC2626',
  primaryDark: '#B91C1C',
  primarySoft: '#FEE2E2',
  onPrimary: '#FFFFFF',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  success: '#059669',
  successSoft: '#D1FAE5',
  info: '#2563EB',
  infoSoft: '#DBEAFE',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
  tabInactive: '#64748B',
  overlay: 'rgba(15, 23, 42, 0.55)',
  cardShadow: '#0F172A',
};

export const darkColors: ThemeColors = {
  background: '#0B1120',
  surface: '#111827',
  surfaceElevated: '#1A2438',
  surfaceMuted: '#1E293B',
  border: '#253146',
  borderStrong: '#334155',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  primary: '#EF4444',
  primaryDark: '#DC2626',
  primarySoft: 'rgba(239, 68, 68, 0.16)',
  onPrimary: '#FFFFFF',
  danger: '#F87171',
  dangerSoft: 'rgba(248, 113, 113, 0.16)',
  warning: '#FBBF24',
  warningSoft: 'rgba(251, 191, 36, 0.16)',
  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.16)',
  info: '#60A5FA',
  infoSoft: 'rgba(96, 165, 250, 0.16)',
  tabBar: '#0F172A',
  tabBarBorder: '#1E293B',
  tabInactive: '#94A3B8',
  overlay: 'rgba(2, 6, 23, 0.72)',
  cardShadow: '#000000',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
} as const;

export const typography = {
  display: {
    fontSize: 32,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '700' as const,
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  bodyMedium: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 21,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
  },
  micro: {
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.4,
  },
} as const;

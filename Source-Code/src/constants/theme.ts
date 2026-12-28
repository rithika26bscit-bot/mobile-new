export interface ThemeColors {
  background: string;
  backgroundAlt: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  surfaceLavender: string;
  surfaceSky: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;

  // Brand colours — student-friendly Blue & Purple
  primary: string;        // Royal Blue
  primaryDark: string;
  primarySoft: string;
  secondary: string;      // Vibrant Purple
  secondaryDark: string;
  secondarySoft: string;
  indigo: string;
  indigoSoft: string;
  onPrimary: string;

  // Semantic status colours
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  info: string;
  infoSoft: string;

  tabBar: string;
  tabBarBorder: string;
  tabInactive: string;
  overlay: string;
  cardShadow: string;
}

export const lightColors: ThemeColors = {
  background: '#F4F6FF',       // Soft ice-blue / lavender white
  backgroundAlt: '#EEF2FF',    // Light indigo tint
  surface: '#FFFFFF',          // Pure crisp white cards
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#F1F5FD',     // Pale blue-white input/chip fill
  surfaceLavender: '#F5F3FF',  // Whisper-soft purple tint
  surfaceSky: '#EFF6FF',       // Whisper-soft blue tint
  border: '#E2E8F7',
  borderStrong: '#C7D2FE',
  text: '#1E1B4B',             // Deep friendly indigo-navy (easier than harsh black)
  textSecondary: '#475569',
  textMuted: '#64748B',

  primary: '#2563EB',          // Vibrant Royal Blue
  primaryDark: '#1D4ED8',
  primarySoft: '#DBEAFE',
  secondary: '#7C3AED',        // Playful Clear Purple
  secondaryDark: '#6D28D9',
  secondarySoft: '#EDE9FE',
  indigo: '#4F46E5',           // Blue-Purple bridge
  indigoSoft: '#E0E7FF',
  onPrimary: '#FFFFFF',

  success: '#059669',
  successSoft: '#D1FAE5',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  danger: '#E11D48',
  dangerSoft: '#FFE4E6',
  info: '#0284C7',
  infoSoft: '#E0F2FE',

  tabBar: '#FFFFFF',
  tabBarBorder: '#E2E8F7',
  tabInactive: '#7C88A6',
  overlay: 'rgba(30, 27, 75, 0.48)',
  cardShadow: '#4F46E5',
};

export const darkColors: ThemeColors = {
  background: '#0F1024',       // Deep midnight indigo
  backgroundAlt: '#151733',
  surface: '#1A1C3A',          // Soft navy-purple card
  surfaceElevated: '#23264D',
  surfaceMuted: '#252954',
  surfaceLavender: '#241F4A',
  surfaceSky: '#172546',
  border: '#2E3263',
  borderStrong: '#4338CA',
  text: '#F5F7FF',
  textSecondary: '#CBD5F5',
  textMuted: '#94A3C8',

  primary: '#60A5FA',          // Luminous Sky Blue
  primaryDark: '#3B82F6',
  primarySoft: 'rgba(96, 165, 250, 0.18)',
  secondary: '#A78BFA',        // Soft Lavender Purple
  secondaryDark: '#8B5CF6',
  secondarySoft: 'rgba(167, 139, 250, 0.2)',
  indigo: '#818CF8',
  indigoSoft: 'rgba(129, 140, 248, 0.2)',
  onPrimary: '#FFFFFF',

  success: '#34D399',
  successSoft: 'rgba(52, 211, 153, 0.18)',
  warning: '#FBBF24',
  warningSoft: 'rgba(251, 191, 36, 0.18)',
  danger: '#FB7185',
  dangerSoft: 'rgba(251, 113, 133, 0.18)',
  info: '#38BDF8',
  infoSoft: 'rgba(56, 189, 248, 0.18)',

  tabBar: '#141630',
  tabBarBorder: '#2A2D59',
  tabInactive: '#8B95BA',
  overlay: 'rgba(6, 7, 20, 0.74)',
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
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 30,
  full: 999,
} as const;

export const typography = {
  display: {
    fontSize: 30,
    fontWeight: '800' as const,
    letterSpacing: -0.5,
  },
  title: {
    fontSize: 22,
    fontWeight: '800' as const,
    letterSpacing: -0.3,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700' as const,
    letterSpacing: -0.15,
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
    fontWeight: '700' as const,
    letterSpacing: 0.5,
  },
} as const;

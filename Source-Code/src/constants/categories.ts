import { Ionicons } from '@expo/vector-icons';
import { ThemeColors } from './theme';
import { RecordCategory } from '../types';

export interface CategoryMeta {
  key: RecordCategory;
  label: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  toneKey: 'primary' | 'secondary' | 'indigo' | 'info' | 'warning' | 'success' | 'danger';
}

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    key: 'Education',
    label: 'Education',
    description: 'Courses, online classes, exams & scholarships',
    icon: 'book-outline',
    toneKey: 'primary',
  },
  {
    key: 'Government Services',
    label: 'Government Services',
    description: 'ID cards, portals, certificates & official notices',
    icon: 'business-outline',
    toneKey: 'indigo',
  },
  {
    key: 'College',
    label: 'College',
    description: 'Timetables, campus events, labs & circulars',
    icon: 'school-outline',
    toneKey: 'secondary',
  },
  {
    key: 'Personal',
    label: 'Personal',
    description: 'Daily reminders, family & club updates',
    icon: 'person-outline',
    toneKey: 'info',
  },
  {
    key: 'Finance',
    label: 'Finance',
    description: 'Fees, bank alerts, bills & payment deadlines',
    icon: 'wallet-outline',
    toneKey: 'warning',
  },
  {
    key: 'Health',
    label: 'Health',
    description: 'Check-ups, medication & wellness reminders',
    icon: 'heart-outline',
    toneKey: 'success',
  },
  {
    key: 'Others',
    label: 'Others',
    description: 'General notices and custom notifications',
    icon: 'ellipsis-horizontal-circle-outline',
    toneKey: 'danger',
  },
];

export function getCategoryMeta(category: RecordCategory): CategoryMeta {
  return CATEGORY_LIST.find((c) => c.key === category) ?? CATEGORY_LIST[CATEGORY_LIST.length - 1];
}

export function getCategoryColors(category: RecordCategory, colors: ThemeColors) {
  const meta = getCategoryMeta(category);
  switch (meta.toneKey) {
    case 'primary':
      return { bg: colors.primarySoft, fg: colors.primary, stripe: colors.primary };
    case 'secondary':
      return { bg: colors.secondarySoft, fg: colors.secondary, stripe: colors.secondary };
    case 'indigo':
      return { bg: colors.indigoSoft, fg: colors.indigo, stripe: colors.indigo };
    case 'info':
      return { bg: colors.infoSoft, fg: colors.info, stripe: colors.info };
    case 'warning':
      return { bg: colors.warningSoft, fg: colors.warning, stripe: colors.warning };
    case 'success':
      return { bg: colors.successSoft, fg: colors.success, stripe: colors.success };
    case 'danger':
      return { bg: colors.dangerSoft, fg: colors.danger, stripe: colors.danger };
  }
}

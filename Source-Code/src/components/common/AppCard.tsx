import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { radius, spacing } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

interface AppCardProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  tone?: 'white' | 'lavender' | 'sky';
  padded?: boolean;
}

export function AppCard({
  children,
  style,
  tone = 'white',
  padded = true,
}: AppCardProps) {
  const { colors, isDark } = useTheme();

  const bgMap = {
    white: colors.surface,
    lavender: colors.surfaceLavender,
    sky: colors.surfaceSky,
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: bgMap[tone],
          borderColor: colors.border,
          padding: padded ? spacing.lg : 0,
          shadowColor: colors.cardShadow,
          shadowOpacity: isDark ? 0.25 : 0.08,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 2,
  },
});

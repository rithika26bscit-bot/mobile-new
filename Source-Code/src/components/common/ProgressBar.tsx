import React from 'react';
import { StyleSheet, View } from 'react-native';
import { radius } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

interface ProgressBarProps {
  percent: number;
  color?: string;
  height?: number;
}

export function ProgressBar({ percent, color, height = 8 }: ProgressBarProps) {
  const { colors } = useTheme();
  const safePercent = Math.max(0, Math.min(100, percent));

  return (
    <View style={[styles.track, { backgroundColor: colors.indigoSoft, height }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${safePercent}%`,
            backgroundColor: color ?? colors.primary,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
});

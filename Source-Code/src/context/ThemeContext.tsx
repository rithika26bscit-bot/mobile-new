import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkColors, lightColors, ThemeColors } from '../constants/theme';
import { ThemePreference } from '../types';

interface ThemeContextValue {
  colors: ThemeColors;
  isDark: boolean;
  preference: ThemePreference;
  largeText: boolean;
  scaleText: (size: number) => number;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: lightColors,
  isDark: false,
  preference: 'light',
  largeText: false,
  scaleText: (size) => size,
});

interface ThemeProviderProps {
  preference: ThemePreference;
  largeText: boolean;
  children: React.ReactNode;
}

export function ThemeProvider({ preference, largeText, children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();

  const value = useMemo<ThemeContextValue>(() => {
    const isDark =
      preference === 'dark' || (preference === 'system' && systemScheme === 'dark');
    const factor = largeText ? 1.12 : 1;
    return {
      colors: isDark ? darkColors : lightColors,
      isDark,
      preference,
      largeText,
      scaleText: (size: number) => Math.round(size * factor),
    };
  }, [preference, systemScheme, largeText]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

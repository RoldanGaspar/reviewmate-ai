import { useColorScheme } from 'react-native';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';
import { useAppStore } from '../store/app.store';

const lightColors = {
  primary: '#007AFF',
  secondary: '#5856D6',
  success: '#34C759',
  warning: '#FF9500',
  error: '#FF3B30',
  
  background: '#FFFFFF',
  surface: '#F2F2F7',
  border: '#C6C6C8',
  
  text: {
    primary: '#000000',
    secondary: '#3C3C4399',
    tertiary: '#3C3C434D',
    inverse: '#FFFFFF',
  },
  
  gray: {
    50: '#F2F2F7',
    100: '#E5E5EA',
    200: '#D1D1D6',
    300: '#C7C7CC',
    400: '#AEAEB2',
    500: '#8E8E93',
  },
};

const darkColors = {
  primary: '#0A84FF', // Dark mode primary
  secondary: '#5E5CE6',
  success: '#30D158',
  warning: '#FF9F0A',
  error: '#FF453A',
  
  background: '#000000',
  surface: '#1C1C1E',
  border: '#38383A',
  
  text: {
    primary: '#FFFFFF',
    secondary: '#EBEBF599',
    tertiary: '#EBEBF54D',
    inverse: '#000000',
  },
  
  gray: {
    50: '#1C1C1E',
    100: '#2C2C2E',
    200: '#3A3A3C',
    300: '#48484A',
    400: '#636366',
    500: '#8E8E93',
  },
};

// For legacy non-hook usages, we export lightColors as the default fallback.
export const COLORS = lightColors as typeof lightColors;

export type ThemeColors = typeof lightColors;

// New hook for dynamic theme colors
export function useThemeColors(): ThemeColors {
  const systemColorScheme = useColorScheme();
  const themePreference = useAppStore(state => state.themePreference);
  
  const isDark = themePreference === 'dark' || (themePreference === 'system' && systemColorScheme === 'dark');
  return isDark ? darkColors : lightColors;
}

// Hook for dynamic stylesheets
export function useAppStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  styleCreator: (colors: ThemeColors) => T
): T {
  const colors = useThemeColors();
  // We disable the exhaustive-deps rule here because styleCreator is expected to be a static function
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => styleCreator(colors), [colors]);
}

export default COLORS;

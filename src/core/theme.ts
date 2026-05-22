import { Platform } from 'react-native';

export type Theme = {
  isDark: boolean;
  colors: {
    bg: string;
    surface: string;
    surface2: string;
    text: string;
    textMuted: string;
    border: string;
    primary: string;
    danger: string;
    ok: string;
    warning: string;
  };
  spacing: {
    s: number;
    m: number;
    l: number;
  };
  radius: {
    s: number;
    m: number;
  };
  font: {
    mono: string;
  };
};

export function buildTheme(scheme: 'light' | 'dark'): Theme {
  const isDark = scheme === 'dark';
  return {
    isDark,
    colors: {
      bg: isDark ? '#0B1220' : '#F5F7FB',
      surface: isDark ? '#0F1A2E' : '#FFFFFF',
      surface2: isDark ? '#13213A' : '#F0F3FA',
      text: isDark ? '#EAF0FF' : '#15223A',
      textMuted: isDark ? '#AAB6D6' : '#5A6B86',
      border: isDark ? '#22365E' : '#D8E0EF',
      primary: isDark ? '#7AA2FF' : '#2F64FF',
      danger: isDark ? '#FF6B6B' : '#D93A3A',
      ok: isDark ? '#2DD4BF' : '#0F766E',
      warning: isDark ? '#FDBA74' : '#C2410C',
    },
    spacing: { s: 8, m: 12, l: 16 },
    radius: { s: 8, m: 12 },
    font: {
      mono: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' })!,
    },
  };
}

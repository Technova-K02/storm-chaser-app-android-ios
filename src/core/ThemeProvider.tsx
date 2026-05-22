import React, { createContext, useContext, useMemo, useState } from 'react';
import { type ColorSchemeName, useColorScheme } from 'react-native';

import { Theme, buildTheme } from './theme';

type ThemeContextValue = {
  theme: Theme;
  colorScheme: NonNullable<ColorSchemeName>;
  setColorScheme: (scheme: NonNullable<ColorSchemeName> | 'system') => void;
  preference: 'system' | NonNullable<ColorSchemeName>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const rawSystem = useColorScheme();
  const systemScheme: 'light' | 'dark' = rawSystem === 'dark' ? 'dark' : 'light';
  const [preference, setPreference] = useState<'system' | 'light' | 'dark'>('system');
  const effectiveScheme = preference === 'system' ? systemScheme : preference;

  const value = useMemo<ThemeContextValue>(() => {
    return {
      theme: buildTheme(effectiveScheme),
      colorScheme: effectiveScheme,
      preference,
      setColorScheme: (scheme) => {
        const next = scheme === 'system' ? 'system' : scheme === 'dark' ? 'dark' : 'light';
        setPreference(next);
      },
    };
  }, [effectiveScheme, preference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

import React from 'react';
import { View, ViewStyle } from 'react-native';

import { useTheme } from '../core/ThemeProvider';

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { theme } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radius.s,
          padding: theme.spacing.m,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

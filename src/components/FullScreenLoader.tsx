import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { useTheme } from '../core/ThemeProvider';

export function FullScreenLoader({ label }: { label?: string }) {
  const { theme } = useTheme();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.bg,
        alignItems: 'center',
        justifyContent: 'center',
        padding: theme.spacing.l,
        gap: theme.spacing.m,
      }}
    >
      <ActivityIndicator size="large" color={theme.colors.primary} />
      {label ? (
        <Text style={{ color: theme.colors.textMuted, fontSize: 14, textAlign: 'center' }}>{label}</Text>
      ) : null}
    </View>
  );
}

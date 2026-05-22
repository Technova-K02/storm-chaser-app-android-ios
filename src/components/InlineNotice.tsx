import React from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '../core/ThemeProvider';

export function InlineNotice({
  tone,
  title,
  detail,
}: {
  tone: 'info' | 'warning' | 'danger' | 'ok';
  title: string;
  detail?: string;
}) {
  const { theme } = useTheme();
  const color =
    tone === 'danger'
      ? theme.colors.danger
      : tone === 'warning'
        ? theme.colors.warning
        : tone === 'ok'
          ? theme.colors.ok
          : theme.colors.primary;
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: color,
        borderRadius: theme.radius.s,
        padding: theme.spacing.m,
        backgroundColor: theme.colors.surface,
        gap: 4,
      }}
    >
      <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{title}</Text>
      {detail ? <Text style={{ color: theme.colors.textMuted }}>{detail}</Text> : null}
    </View>
  );
}

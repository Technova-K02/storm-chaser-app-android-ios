import React from 'react';
import { Text, TextInput, View } from 'react-native';

import { useTheme } from '../core/ThemeProvider';

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  const { theme } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.textMuted}
        multiline={multiline}
        style={{
          minHeight: multiline ? 96 : undefined,
          color: theme.colors.text,
          backgroundColor: theme.colors.surface2,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radius.s,
          paddingHorizontal: 12,
          paddingVertical: 10,
          textAlignVertical: multiline ? 'top' : 'auto',
        }}
      />
    </View>
  );
}

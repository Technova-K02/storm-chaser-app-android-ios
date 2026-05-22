import React from 'react';
import { Pressable, Text, ViewStyle } from 'react-native';

import { useTheme } from '../core/ThemeProvider';

export function PrimaryButton({
  label,
  onPress,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        {
          backgroundColor: disabled ? theme.colors.border : theme.colors.primary,
          opacity: pressed ? 0.9 : 1,
          paddingVertical: 12,
          paddingHorizontal: 14,
          borderRadius: theme.radius.s,
          alignItems: 'center',
        },
        style,
      ]}
    >
      <Text style={{ color: theme.isDark ? '#081028' : '#FFFFFF', fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}

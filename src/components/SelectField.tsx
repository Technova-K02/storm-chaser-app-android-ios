import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { useTheme } from '../core/ThemeProvider';

export function SelectField({
  label,
  valueLabel,
  onPress,
}: {
  label: string;
  valueLabel: string;
  onPress: () => void;
}) {
  const { theme } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>{label}</Text>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          opacity: pressed ? 0.9 : 1,
          backgroundColor: theme.colors.surface2,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radius.s,
          paddingHorizontal: 12,
          paddingVertical: 12,
        })}
      >
        <Text style={{ color: theme.colors.text }}>{valueLabel}</Text>
      </Pressable>
    </View>
  );
}

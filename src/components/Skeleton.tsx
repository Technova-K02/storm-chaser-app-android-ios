import React from 'react';
import { View } from 'react-native';

import { useTheme } from '../core/ThemeProvider';

export function SkeletonLine({ width = '100%', height = 12 }: { width?: number | `${number}%`; height?: number }) {
  const { theme } = useTheme();
  return (
    <View
      style={{
        width,
        height,
        borderRadius: 6,
        backgroundColor: theme.isDark ? '#1C2C4C' : '#DDE6F8',
      }}
    />
  );
}

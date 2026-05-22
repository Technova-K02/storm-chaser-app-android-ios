import React from 'react';
import { Text, View } from 'react-native';

import { useTheme } from '../../core/ThemeProvider';
import { InlineNotice } from '../../components/InlineNotice';

export function MapScreen() {
  const { theme } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l }}>
      <InlineNotice
        tone="info"
        title="Map not available on web"
        detail="Run the app on a device or emulator to see storm pins on the map."
      />
      <Text style={{ color: theme.colors.textMuted, marginTop: theme.spacing.m, fontSize: 12 }}>
        The rest of the app (weather + storm log) is designed for mobile, and uses device camera/location APIs.
      </Text>
    </View>
  );
}

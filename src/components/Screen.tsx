import React from 'react';
import type { ReactElement } from 'react';
import { ScrollView, View, ViewStyle } from 'react-native';
import type { RefreshControlProps } from 'react-native';

import { useTheme } from '../core/ThemeProvider';

export function Screen({
  children,
  padded = true,
  scroll = true,
  style,
  refreshControl,
}: {
  children: React.ReactNode;
  padded?: boolean;
  scroll?: boolean;
  style?: ViewStyle;
  refreshControl?: ReactElement<RefreshControlProps>;
}) {
  const { theme } = useTheme();
  const content = (
    <View
      style={[
        {
          padding: padded ? theme.spacing.l : 0,
          gap: theme.spacing.m,
        },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (!scroll) {
    return <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>{content}</View>;
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
      contentContainerStyle={{ paddingBottom: 40 }}
      refreshControl={refreshControl}
    >
      {content}
    </ScrollView>
  );
}

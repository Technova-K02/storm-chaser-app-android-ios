import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';

import { useTheme } from './ThemeProvider';
import { WeatherScreen } from '../features/weather/WeatherScreen';
import { CaptureStack } from '../features/storms/CaptureStack';
import { StormsStack } from '../features/storms/StormsStack';
import { MapScreen } from '../features/map/MapScreen';
import { SettingsScreen } from '../features/settings/SettingsScreen';

export type RootTabParamList = {
  Weather: undefined;
  Capture: undefined;
  Log: undefined;
  Map: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const RootStack = createNativeStackNavigator();

export function RootNavigator() {
  const { theme, colorScheme } = useTheme();
  const navTheme = colorScheme === 'dark' ? DarkTheme : DefaultTheme;

  return (
    <NavigationContainer
      theme={{
        ...navTheme,
        colors: {
          ...navTheme.colors,
          background: theme.colors.bg,
          card: theme.colors.surface,
          border: theme.colors.border,
          text: theme.colors.text,
          primary: theme.colors.primary,
        },
      }}
    >
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="RootTabs" component={RootTabs} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

function RootTabs() {
  const { theme } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.text,
        tabBarStyle: { backgroundColor: theme.colors.surface, borderTopColor: theme.colors.border },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarIcon: ({ color, size }) => {
          const iconName = (() => {
            switch (route.name) {
              case 'Weather':
                return 'cloud-outline';
              case 'Capture':
                return 'camera-outline';
              case 'Log':
                return 'list-outline';
              case 'Map':
                return 'map-outline';
              case 'Settings':
                return 'settings-outline';
              default:
                return 'ellipse-outline';
            }
          })();
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Weather" component={WeatherScreen} options={{ title: 'Weather' }} />
      <Tab.Screen name="Capture" component={CaptureStack} options={{ title: 'Capture' }} />
      <Tab.Screen name="Log" component={StormsStack} options={{ title: 'Log' }} />
      <Tab.Screen name="Map" component={MapScreen} options={{ title: 'Map' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}

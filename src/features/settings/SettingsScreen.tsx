import * as FileSystem from 'expo-file-system/legacy';
import React, { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { useTheme } from '../../core/ThemeProvider';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { InlineNotice } from '../../components/InlineNotice';
import { clearAllStorms } from '../storms/stormsRepo';
import { clearCachedWeather } from '../weather/weatherCache';
import { useLastKnownWeather } from '../weather/useLastKnownWeather';

async function clearStormPhotos() {
  const dir = `${FileSystem.documentDirectory}storms`;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) return;
  const files = await FileSystem.readDirectoryAsync(dir);
  await Promise.all(files.map((f) => FileSystem.deleteAsync(`${dir}/${f}`, { idempotent: true })));
}

export function SettingsScreen() {
  const { theme, preference, setColorScheme } = useTheme();
  const { setLastWeather } = useLastKnownWeather();
  const [busy, setBusy] = useState(false);

  const options = useMemo(() => {
    return [
      { key: 'system' as const, label: 'System' },
      { key: 'light' as const, label: 'Light' },
      { key: 'dark' as const, label: 'Dark' },
    ];
  }, []);

  function confirmClear() {
    Alert.alert('Clear local data?', 'This removes all saved storm reports and cached weather from this device.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          try {
            setBusy(true);
            await clearAllStorms();
            await clearStormPhotos();
            await clearCachedWeather();
            await setLastWeather(null);
            Alert.alert('Cleared', 'Local storm data and cached weather have been removed.');
          } catch (e: any) {
            Alert.alert('Clear failed', e?.message ?? 'Could not clear local data.');
          } finally {
            setBusy(false);
          }
        },
      },
    ]);
  }

  return (
    <Screen>
      <Card style={{ gap: theme.spacing.m }}>
        <Text style={{ color: theme.colors.text, fontWeight: '800', fontSize: 16 }}>Appearance</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {options.map((o) => {
            const selected = preference === o.key;
            return (
              <Pressable
                key={o.key}
                onPress={() => setColorScheme(o.key)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.9 : 1,
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: theme.radius.s,
                  backgroundColor: selected ? theme.colors.primary : theme.colors.surface2,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  alignItems: 'center',
                })}
              >
                <Text style={{ color: selected ? (theme.isDark ? '#081028' : '#FFFFFF') : theme.colors.text }}>
                  {o.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
          Uses system theme by default, and supports manual light/dark override.
        </Text>
      </Card>

      <Card style={{ gap: theme.spacing.m }}>
        <Text style={{ color: theme.colors.text, fontWeight: '800', fontSize: 16 }}>Storage</Text>
        <InlineNotice tone="warning" title="Local-only storage" detail="Storm photos and metadata are stored on-device." />
        <Pressable
          onPress={confirmClear}
          disabled={busy}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            backgroundColor: busy ? theme.colors.border : theme.colors.danger,
            paddingVertical: 12,
            borderRadius: theme.radius.s,
            alignItems: 'center',
          })}
        >
          <Text style={{ color: theme.isDark ? '#081028' : '#FFFFFF', fontWeight: '800' }}>
            {busy ? 'Clearing...' : 'Clear Local Data'}
          </Text>
        </Pressable>
      </Card>
    </Screen>
  );
}

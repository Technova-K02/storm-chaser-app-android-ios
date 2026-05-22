import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as FileSystem from 'expo-file-system/legacy';
import React, { useMemo, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../core/ThemeProvider';
import type { CaptureStackParamList } from '../CaptureStack';
import { Screen } from '../../../components/Screen';
import { Card } from '../../../components/Card';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { TextField } from '../../../components/TextField';
import { SelectField } from '../../../components/SelectField';
import { STORM_TYPES, type StormType, type StormReport } from '../types';
import { createId } from '../../../utils/id';
import { addStorm } from '../stormsRepo';
import { formatCoord } from '../../../utils/format';
import { useLastKnownWeather } from '../../weather/useLastKnownWeather';

type Rt = RouteProp<CaptureStackParamList, 'Metadata'>;
type Nav = NativeStackNavigationProp<CaptureStackParamList, 'Metadata'>;

async function ensureStormsDir() {
  const dir = `${FileSystem.documentDirectory}storms`;
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
  return dir;
}

export function CaptureMetadataScreen() {
  const { theme } = useTheme();
  const route = useRoute<Rt>();
  const navigation = useNavigation<Nav>();
  const { lastWeather } = useLastKnownWeather();

  const [stormType, setStormType] = useState<StormType>('Supercell');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [stormTypePickerOpen, setStormTypePickerOpen] = useState(false);

  const coordsLabel = useMemo(() => {
    return `${formatCoord(route.params.lat)}, ${formatCoord(route.params.lon)}`;
  }, [route.params.lat, route.params.lon]);

  async function save() {
    try {
      setBusy(true);
      const id = createId();
      const stormsDir = await ensureStormsDir();
      const finalPhotoUri = `${stormsDir}/${id}.jpg`;
      await FileSystem.copyAsync({ from: route.params.tempPhotoUri, to: finalPhotoUri });

      const now = new Date().toISOString();
      const storm: StormReport = {
        id,
        photoUri: finalPhotoUri,
        lat: route.params.lat,
        lon: route.params.lon,
        occurredAt: route.params.occurredAt,
        notes,
        stormType,
        weatherTempC: lastWeather?.current?.temperatureC ?? null,
        weatherWindKph: lastWeather?.current?.windKph ?? null,
        weatherPrecipMm: lastWeather?.current?.precipMm ?? null,
        weatherCode: lastWeather?.current?.weatherCode ?? null,
        createdAt: now,
      };

      await addStorm(storm);
      Alert.alert('Saved', 'Storm report saved to your local log.');
      navigation.popToTop();
    } catch (e: any) {
      Alert.alert('Save failed', e?.message ?? 'Could not save storm report.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Image source={{ uri: route.params.tempPhotoUri }} style={{ width: '100%', height: 220 }} />
      </Card>

      <Card style={{ gap: theme.spacing.m }}>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Location</Text>
        <Text style={{ color: theme.colors.text, fontFamily: theme.font.mono }}>{coordsLabel}</Text>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Captured</Text>
        <Text style={{ color: theme.colors.text }}>{new Date(route.params.occurredAt).toLocaleString()}</Text>
      </Card>

      <Card style={{ gap: theme.spacing.m }}>
        <SelectField
          label="Storm type"
          valueLabel={stormType}
          onPress={() => setStormTypePickerOpen((v) => !v)}
        />
        {stormTypePickerOpen ? (
          <View style={{ gap: 6 }}>
            {STORM_TYPES.map((t) => (
              <Pressable
                key={t}
                onPress={() => {
                  setStormType(t);
                  setStormTypePickerOpen(false);
                }}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.9 : 1,
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: theme.radius.s,
                  backgroundColor: t === stormType ? theme.colors.surface2 : theme.colors.surface,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                })}
              >
                <Text style={{ color: theme.colors.text }}>{t}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        <TextField label="Notes" value={notes} onChangeText={setNotes} placeholder="What did you observe?" multiline />
      </Card>

      {lastWeather?.current ? (
        <Card style={{ gap: 6 }}>
          <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Weather snapshot (from Weather tab)</Text>
          <Text style={{ color: theme.colors.text }}>
            {lastWeather.current.summary} • {Math.round(lastWeather.current.temperatureC)}°C •{' '}
            {Math.round(lastWeather.current.windKph)} km/h wind • {lastWeather.current.precipMm.toFixed(1)} mm precip
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
            If you haven’t refreshed Weather recently, this may be stale.
          </Text>
        </Card>
      ) : null}

      <PrimaryButton label={busy ? 'Saving...' : 'Save Report'} onPress={save} disabled={busy} />
    </Screen>
  );
}

import * as Location from 'expo-location';
import React, { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Pressable, Text, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';

import { useTheme } from '../../core/ThemeProvider';
import { InlineNotice } from '../../components/InlineNotice';
import { listStorms } from '../storms/stormsRepo';
import type { StormReport } from '../storms/types';

function computeRegion(storms: StormReport[]): Region {
  const lats = storms.map((s) => s.lat);
  const lons = storms.map((s) => s.lon);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const latitude = (minLat + maxLat) / 2;
  const longitude = (minLon + maxLon) / 2;
  const latitudeDelta = Math.max(0.05, (maxLat - minLat) * 1.8);
  const longitudeDelta = Math.max(0.05, (maxLon - minLon) * 1.8);
  return { latitude, longitude, latitudeDelta, longitudeDelta };
}

export function MapScreen() {
  const { theme } = useTheme();
  const [storms, setStorms] = useState<StormReport[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState<Region | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const rows = await listStorms();
      setStorms(rows);
      setRegion(rows.length ? computeRegion(rows) : null);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load storms.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load])
  );

  const empty = useMemo(() => !loading && !error && storms.length === 0, [loading, error, storms.length]);

  async function centerOnMe() {
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (p.status !== 'granted') {
        setError('Location permission not granted.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setRegion({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        latitudeDelta: 0.12,
        longitudeDelta: 0.12,
      });
    } catch (e: any) {
      setError(e?.message ?? 'Could not get current location.');
    }
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l, gap: theme.spacing.m }}>
        <InlineNotice tone="danger" title="Not found" detail={error} />
        <Pressable
          onPress={load}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            backgroundColor: theme.colors.primary,
            paddingVertical: 12,
            borderRadius: theme.radius.s,
            alignItems: 'center',
          })}
        >
          <Text style={{ color: theme.isDark ? '#081028' : '#FFFFFF', fontWeight: '800' }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (empty) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l }}>
        <InlineNotice
          tone="info"
          title="No storm locations yet"
          detail="Save a report from the Capture tab and it will appear here."
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={
          region ?? {
            latitude: 52.3702,
            longitude: 4.8952,
            latitudeDelta: 8,
            longitudeDelta: 8,
          }
        }
        region={region ?? undefined}
        onRegionChangeComplete={(r) => setRegion(r)}
      >
        {storms.map((s) => (
          <Marker
            key={s.id}
            coordinate={{ latitude: s.lat, longitude: s.lon }}
            title={s.stormType}
            description={new Date(s.occurredAt).toLocaleString()}
          />
        ))}
      </MapView>

      <View
        style={{
          position: 'absolute',
          left: theme.spacing.l,
          right: theme.spacing.l,
          bottom: theme.spacing.l,
          flexDirection: 'row',
          gap: theme.spacing.m,
        }}
        pointerEvents="box-none"
      >
        <Pressable
          onPress={centerOnMe}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            flex: 1,
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            borderWidth: 1,
            borderRadius: theme.radius.s,
            paddingVertical: 12,
            alignItems: 'center',
          })}
        >
          <Text style={{ color: theme.colors.text, fontWeight: '700' }}>Center on Me</Text>
        </Pressable>
        <Pressable
          onPress={load}
          style={({ pressed }) => ({
            opacity: pressed ? 0.9 : 1,
            flex: 1,
            backgroundColor: theme.colors.primary,
            borderRadius: theme.radius.s,
            paddingVertical: 12,
            alignItems: 'center',
          })}
        >
          <Text style={{ color: theme.isDark ? '#081028' : '#FFFFFF', fontWeight: '800' }}>Refresh Pins</Text>
        </Pressable>
      </View>
    </View>
  );
}

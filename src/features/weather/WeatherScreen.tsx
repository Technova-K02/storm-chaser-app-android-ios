import * as Location from 'expo-location';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, Text, View } from 'react-native';

import { useTheme } from '../../core/ThemeProvider';
import { Card } from '../../components/Card';
import { InlineNotice } from '../../components/InlineNotice';
import { Screen } from '../../components/Screen';
import { SkeletonLine } from '../../components/Skeleton';
import type { WeatherData } from './types';
import { fetchWeather } from './weatherApi';
import { useLastKnownWeather } from './useLastKnownWeather';
import { formatCoord } from '../../utils/format';

export function WeatherScreen() {
  const { theme } = useTheme();
  const { lastWeather, setLastWeather, loaded } = useLastKnownWeather();

  const [perm, setPerm] = useState<Location.PermissionStatus | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const p = await Location.requestForegroundPermissionsAsync();
      setPerm(p.status);
    })();
  }, []);

  const canLocate = perm === 'granted';

  const load = useCallback(async () => {
    try {
      setError(null);
      if (!canLocate) {
        throw new Error('Location permission not granted.');
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const w = await fetchWeather(pos.coords.latitude, pos.coords.longitude);
      setWeather(w);
      await setLastWeather(w);
    } catch (e: any) {
      setError(e?.message ?? 'Could not retrieve weather data.');
      setWeather(null);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [canLocate, setLastWeather]);

  useEffect(() => {
    if (perm == null) return;
    setLoading(true);
    void load();
  }, [perm, load]);

  const displayed = weather ?? lastWeather;
  const showingCached = !weather && !!lastWeather;

  const header = useMemo(() => {
    if (!displayed) return null;
    return `${formatCoord(displayed.latitude)}, ${formatCoord(displayed.longitude)}`;
  }, [displayed]);

  if (!loaded || loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l, gap: theme.spacing.m }}>
        <Card style={{ gap: 10 }}>
          <SkeletonLine width="45%" />
          <SkeletonLine width="80%" height={18} />
          <SkeletonLine width="65%" />
        </Card>
        <Card style={{ gap: 10 }}>
          <SkeletonLine width="35%" />
          <SkeletonLine width="90%" />
          <SkeletonLine width="55%" />
        </Card>
      </View>
    );
  }

  if (!displayed) {
    return (
      <Screen>
        <InlineNotice tone="danger" title="Not found" detail={error ?? 'No weather data available.'} />
        {!canLocate ? (
          <InlineNotice
            tone="warning"
            title="Enable location"
            detail="Grant location permission so the app can fetch weather for where you are."
          />
        ) : null}
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      padded
      style={{ gap: theme.spacing.m }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => (setRefreshing(true), void load())} />}
    >
      <Card style={{ gap: 8 }}>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Current location</Text>
        <Text style={{ color: theme.colors.text, fontFamily: theme.font.mono }}>{header}</Text>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
          Updated {new Date(displayed.fetchedAt).toLocaleString()}
          {showingCached ? ' (cached)' : ''}
        </Text>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={{ color: theme.colors.text, fontWeight: '800', fontSize: 18 }}>{displayed.current.summary}</Text>
        <Text style={{ color: theme.colors.textMuted }}>
          {Math.round(displayed.current.temperatureC)}°C • {Math.round(displayed.current.windKph)} km/h wind •{' '}
          {displayed.current.precipMm.toFixed(1)} mm precip
        </Text>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
          Wind direction: {Math.round(displayed.current.windDirectionDeg)}°
        </Text>
      </Card>

      <Card style={{ gap: 10 }}>
        <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>5-day forecast</Text>
        <View style={{ gap: 10 }}>
          {displayed.forecast.map((d) => (
            <View
              key={d.date}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: theme.radius.s,
                backgroundColor: theme.colors.surface2,
                borderWidth: 1,
                borderColor: theme.colors.border,
                gap: 2,
              }}
            >
              <Text style={{ color: theme.colors.text, fontWeight: '700' }}>{d.date}</Text>
              <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
                {d.summary} • {Math.round(d.tempMinC)}°C - {Math.round(d.tempMaxC)}°C
              </Text>
              <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
                {d.precipSumMm.toFixed(1)} mm precip • up to {Math.round(d.windMaxKph)} km/h wind
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {error ? <InlineNotice tone="warning" title="Using cached data" detail={error} /> : null}
    </Screen>
  );
}

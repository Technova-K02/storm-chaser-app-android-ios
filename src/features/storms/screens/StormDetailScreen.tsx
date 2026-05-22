import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as FileSystem from 'expo-file-system/legacy';
import React, { useEffect, useState } from 'react';
import { Alert, Image, Pressable, Text, View } from 'react-native';

import { useTheme } from '../../../core/ThemeProvider';
import { Screen } from '../../../components/Screen';
import { Card } from '../../../components/Card';
import { InlineNotice } from '../../../components/InlineNotice';
import { SkeletonLine } from '../../../components/Skeleton';
import type { StormsStackParamList } from '../StormsStack';
import { deleteStorm, getStorm } from '../stormsRepo';
import { formatCoord } from '../../../utils/format';
import { describeWeatherCode } from '../../weather/weatherCodes';

type Rt = RouteProp<StormsStackParamList, 'StormDetail'>;
type Nav = NativeStackNavigationProp<StormsStackParamList, 'StormDetail'>;

export function StormDetailScreen() {
  const { theme } = useTheme();
  const route = useRoute<Rt>();
  const navigation = useNavigation<Nav>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storm, setStorm] = useState<Awaited<ReturnType<typeof getStorm>>>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setError(null);
        const s = await getStorm(route.params.id);
        if (!cancelled) setStorm(s);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? 'Failed to load report.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [route.params.id]);

  async function onDelete() {
    if (!storm) return;
    Alert.alert('Delete report?', 'This will remove the report and its photo from local storage.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteStorm(storm.id);
            await FileSystem.deleteAsync(storm.photoUri, { idempotent: true });
            navigation.goBack();
          } catch (e: any) {
            Alert.alert('Delete failed', e?.message ?? 'Could not delete storm report.');
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l, gap: theme.spacing.m }}>
        <Card style={{ gap: 10 }}>
          <SkeletonLine width="70%" />
          <SkeletonLine width="95%" />
          <SkeletonLine width="40%" />
        </Card>
      </View>
    );
  }

  if (error || !storm) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l }}>
        <InlineNotice tone="danger" title="Not found" detail={error ?? 'This storm report no longer exists.'} />
      </View>
    );
  }

  const weatherText =
    storm.weatherCode != null
      ? describeWeatherCode(storm.weatherCode)
      : storm.weatherTempC != null
        ? 'Weather'
        : null;

  return (
    <Screen>
      <Card style={{ padding: 0, overflow: 'hidden' }}>
        <Image source={{ uri: storm.photoUri }} style={{ width: '100%', height: 260 }} />
      </Card>

      <Card style={{ gap: 6 }}>
        <Text style={{ color: theme.colors.text, fontWeight: '800', fontSize: 18 }}>{storm.stormType}</Text>
        <Text style={{ color: theme.colors.textMuted }}>{new Date(storm.occurredAt).toLocaleString()}</Text>
        <Text style={{ color: theme.colors.textMuted, fontFamily: theme.font.mono }}>
          {formatCoord(storm.lat)}, {formatCoord(storm.lon)}
        </Text>
      </Card>

      {storm.notes ? (
        <Card style={{ gap: 6 }}>
          <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Notes</Text>
          <Text style={{ color: theme.colors.text }}>{storm.notes}</Text>
        </Card>
      ) : null}

      {weatherText ? (
        <Card style={{ gap: 6 }}>
          <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Weather snapshot</Text>
          <Text style={{ color: theme.colors.text }}>{weatherText}</Text>
          {storm.weatherTempC != null ? (
            <Text style={{ color: theme.colors.textMuted }}>
              {Math.round(storm.weatherTempC)}°C • {storm.weatherWindKph != null ? Math.round(storm.weatherWindKph) : '?'}
              km/h wind • {storm.weatherPrecipMm != null ? storm.weatherPrecipMm.toFixed(1) : '?'} mm precip
            </Text>
          ) : null}
        </Card>
      ) : null}

      <Pressable
        onPress={onDelete}
        style={({ pressed }) => ({
          opacity: pressed ? 0.9 : 1,
          backgroundColor: theme.colors.danger,
          paddingVertical: 12,
          borderRadius: theme.radius.s,
          alignItems: 'center',
        })}
      >
        <Text style={{ color: theme.isDark ? '#081028' : '#FFFFFF', fontWeight: '800' }}>Delete Report</Text>
      </Pressable>
    </Screen>
  );
}

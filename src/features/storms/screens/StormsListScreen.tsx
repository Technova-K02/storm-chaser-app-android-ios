import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useCallback, useState } from 'react';
import { FlatList, Image, Pressable, RefreshControl, Text, View } from 'react-native';

import { useTheme } from '../../../core/ThemeProvider';
import { Card } from '../../../components/Card';
import { InlineNotice } from '../../../components/InlineNotice';
import { SkeletonLine } from '../../../components/Skeleton';
import { listStorms } from '../stormsRepo';
import type { StormReport } from '../types';
import type { StormsStackParamList } from '../StormsStack';
import { formatCoord } from '../../../utils/format';
import { describeWeatherCode } from '../../weather/weatherCodes';

type Nav = NativeStackNavigationProp<StormsStackParamList, 'Storms'>;

export function StormsListScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Nav>();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [storms, setStorms] = useState<StormReport[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const rows = await listStorms();
      setStorms(rows);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load storms.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void load();
    }, [load])
  );

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l, gap: theme.spacing.m }}>
        <Card style={{ gap: 10 }}>
          <SkeletonLine width="60%" />
          <SkeletonLine width="90%" />
          <SkeletonLine width="40%" />
        </Card>
        <Card style={{ gap: 10 }}>
          <SkeletonLine width="55%" />
          <SkeletonLine width="85%" />
          <SkeletonLine width="35%" />
        </Card>
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l }}>
        <InlineNotice tone="danger" title="Not found" detail={error} />
      </View>
    );
  }

  if (!storms.length) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, padding: theme.spacing.l }}>
        <InlineNotice
          tone="info"
          title="No storms yet"
          detail="Use the Capture tab to take a photo and save your first storm report."
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <FlatList
        data={storms}
        keyExtractor={(s) => s.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => (setRefreshing(true), void load())} />}
        contentContainerStyle={{ padding: theme.spacing.l, gap: theme.spacing.m }}
        renderItem={({ item }) => {
          const weatherLabel =
            item.weatherCode != null ? describeWeatherCode(item.weatherCode) : item.weatherTempC != null ? 'Weather' : '';
          const right = item.weatherTempC != null ? `${Math.round(item.weatherTempC)}°C` : '';
          return (
            <Pressable
              onPress={() => navigation.navigate('StormDetail', { id: item.id })}
              style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
            >
              <Card style={{ padding: 0, overflow: 'hidden' }}>
                <View style={{ flexDirection: 'row' }}>
                  <Image source={{ uri: item.photoUri }} style={{ width: 96, height: 96, backgroundColor: '#000' }} />
                  <View style={{ flex: 1, padding: theme.spacing.m, gap: 4 }}>
                    <Text style={{ color: theme.colors.text, fontWeight: '800' }}>{item.stormType}</Text>
                    <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
                      {new Date(item.occurredAt).toLocaleString()}
                    </Text>
                    <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
                      {formatCoord(item.lat)}, {formatCoord(item.lon)}
                    </Text>
                    {weatherLabel ? (
                      <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>
                        {weatherLabel} {right ? `• ${right}` : ''}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </Card>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

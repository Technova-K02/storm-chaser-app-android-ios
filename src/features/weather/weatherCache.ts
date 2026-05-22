import AsyncStorage from '@react-native-async-storage/async-storage';

import type { WeatherData } from './types';

const KEY = 'weather:last';

export async function loadCachedWeather(): Promise<WeatherData | null> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as WeatherData;
  } catch {
    return null;
  }
}

export async function saveCachedWeather(data: WeatherData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}

export async function clearCachedWeather(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}

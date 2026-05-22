import { z } from 'zod';

import type { ForecastDay, WeatherData } from './types';
import { describeWeatherCode } from './weatherCodes';

const OpenMeteoResponse = z.object({
  latitude: z.number(),
  longitude: z.number(),
  current: z.object({
    time: z.string(),
    temperature_2m: z.number(),
    precipitation: z.number(),
    weather_code: z.number(),
    wind_speed_10m: z.number(),
    wind_direction_10m: z.number(),
  }),
  daily: z.object({
    time: z.array(z.string()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    precipitation_sum: z.array(z.number()),
    wind_speed_10m_max: z.array(z.number()),
    weather_code: z.array(z.number()),
  }),
});

export async function fetchWeather(latitude: number, longitude: number): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(latitude)}` +
    `&longitude=${encodeURIComponent(longitude)}` +
    `&current=temperature_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,weather_code` +
    `&timezone=auto`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Weather request failed (${res.status})`);
  }
  const json = await res.json();
  const parsed = OpenMeteoResponse.safeParse(json);
  if (!parsed.success) {
    throw new Error('Weather data parse failed');
  }
  const data = parsed.data;

  const forecast: ForecastDay[] = data.daily.time.slice(0, 5).map((date, idx) => {
    const code = data.daily.weather_code[idx] ?? 0;
    return {
      date,
      tempMaxC: data.daily.temperature_2m_max[idx] ?? 0,
      tempMinC: data.daily.temperature_2m_min[idx] ?? 0,
      precipSumMm: data.daily.precipitation_sum[idx] ?? 0,
      windMaxKph: data.daily.wind_speed_10m_max[idx] ?? 0,
      weatherCode: code,
      summary: describeWeatherCode(code),
    };
  });

  const code = data.current.weather_code;
  return {
    fetchedAt: new Date().toISOString(),
    latitude: data.latitude,
    longitude: data.longitude,
    current: {
      time: data.current.time,
      temperatureC: data.current.temperature_2m,
      windKph: data.current.wind_speed_10m,
      windDirectionDeg: data.current.wind_direction_10m,
      precipMm: data.current.precipitation,
      weatherCode: code,
      summary: describeWeatherCode(code),
    },
    forecast,
  };
}


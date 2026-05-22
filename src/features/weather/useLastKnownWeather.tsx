import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import type { WeatherData } from './types';
import { loadCachedWeather, saveCachedWeather } from './weatherCache';

type WeatherContextValue = {
  lastWeather: WeatherData | null;
  setLastWeather: (d: WeatherData | null) => Promise<void>;
  loaded: boolean;
};

const WeatherContext = createContext<WeatherContextValue | null>(null);

export function LastKnownWeatherProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [lastWeather, setLastWeatherState] = useState<WeatherData | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const cached = await loadCachedWeather();
      if (!cancelled) {
        setLastWeatherState(cached);
        setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<WeatherContextValue>(() => {
    return {
      lastWeather,
      loaded,
      setLastWeather: async (d) => {
        setLastWeatherState(d);
        if (d) await saveCachedWeather(d);
      },
    };
  }, [lastWeather, loaded]);

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useLastKnownWeather() {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useLastKnownWeather must be used within LastKnownWeatherProvider');
  return ctx;
}

export type CurrentWeather = {
  time: string; // ISO-ish string from API
  temperatureC: number;
  windKph: number;
  windDirectionDeg: number;
  precipMm: number;
  weatherCode: number;
  summary: string;
};

export type ForecastDay = {
  date: string; // YYYY-MM-DD
  tempMaxC: number;
  tempMinC: number;
  precipSumMm: number;
  windMaxKph: number;
  weatherCode: number;
  summary: string;
};

export type WeatherData = {
  fetchedAt: string; // ISO
  latitude: number;
  longitude: number;
  current: CurrentWeather;
  forecast: ForecastDay[];
};


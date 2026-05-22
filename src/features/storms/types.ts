export type StormType =
  | 'Supercell'
  | 'Squall Line'
  | 'Tornado'
  | 'Hail'
  | 'Lightning'
  | 'Flash Flood'
  | 'Other';

export type StormReport = {
  id: string;
  photoUri: string;
  lat: number;
  lon: number;
  occurredAt: string; // ISO string
  notes: string;
  stormType: StormType;
  weatherTempC: number | null;
  weatherWindKph: number | null;
  weatherPrecipMm: number | null;
  weatherCode: number | null;
  createdAt: string; // ISO string
};

export const STORM_TYPES: StormType[] = [
  'Supercell',
  'Squall Line',
  'Tornado',
  'Hail',
  'Lightning',
  'Flash Flood',
  'Other',
];


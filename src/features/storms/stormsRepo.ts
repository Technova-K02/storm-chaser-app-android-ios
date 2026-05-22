import { getDb } from '../../db/db';
import type { StormReport, StormType } from './types';

type StormRow = {
  id: string;
  photoUri: string;
  lat: number;
  lon: number;
  occurredAt: string;
  notes: string | null;
  stormType: StormType;
  weatherTempC: number | null;
  weatherWindKph: number | null;
  weatherPrecipMm: number | null;
  weatherCode: number | null;
  createdAt: string;
};

function rowToModel(r: StormRow): StormReport {
  return {
    id: r.id,
    photoUri: r.photoUri,
    lat: r.lat,
    lon: r.lon,
    occurredAt: r.occurredAt,
    notes: r.notes ?? '',
    stormType: r.stormType,
    weatherTempC: r.weatherTempC,
    weatherWindKph: r.weatherWindKph,
    weatherPrecipMm: r.weatherPrecipMm,
    weatherCode: r.weatherCode,
    createdAt: r.createdAt,
  };
}

export async function listStorms(): Promise<StormReport[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<StormRow>(`SELECT * FROM storms ORDER BY occurredAt DESC`);
  return rows.map(rowToModel);
}

export async function getStorm(id: string): Promise<StormReport | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<StormRow>(`SELECT * FROM storms WHERE id = ?`, id);
  return row ? rowToModel(row) : null;
}

export async function addStorm(storm: StormReport): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO storms (
      id, photoUri, lat, lon, occurredAt, notes, stormType,
      weatherTempC, weatherWindKph, weatherPrecipMm, weatherCode,
      createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    storm.id,
    storm.photoUri,
    storm.lat,
    storm.lon,
    storm.occurredAt,
    storm.notes || null,
    storm.stormType,
    storm.weatherTempC,
    storm.weatherWindKph,
    storm.weatherPrecipMm,
    storm.weatherCode,
    storm.createdAt
  );
}

export async function deleteStorm(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(`DELETE FROM storms WHERE id = ?`, id);
}

export async function clearAllStorms(): Promise<void> {
  const db = await getDb();
  await db.execAsync(`DELETE FROM storms;`);
}


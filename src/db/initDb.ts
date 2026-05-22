import { getDb } from './db';

export async function initDb() {
  const db = await getDb();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS storms (
      id TEXT PRIMARY KEY NOT NULL,
      photoUri TEXT NOT NULL,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      occurredAt TEXT NOT NULL,
      notes TEXT,
      stormType TEXT NOT NULL,
      weatherTempC REAL,
      weatherWindKph REAL,
      weatherPrecipMm REAL,
      weatherCode INTEGER,
      createdAt TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_storms_occurredAt ON storms(occurredAt DESC);
  `);
}


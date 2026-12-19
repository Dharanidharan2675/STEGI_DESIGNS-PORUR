import { getDatabase } from '@netlify/database';

let cachedDb = null;

export function getDb() {
  if (!cachedDb) {
    cachedDb = getDatabase();
  }
  return cachedDb;
}

export async function checkDbHealth() {
  try {
    const db = getDb();
    await db.sql`SELECT 1 AS ok`;
    return { connected: true, mode: 'Netlify Database (PostgreSQL)' };
  } catch (err) {
    return {
      connected: false,
      mode: 'Disconnected',
      error: err?.message || 'Database connection unavailable'
    };
  }
}

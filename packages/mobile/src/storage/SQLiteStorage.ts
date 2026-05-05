import { openDatabaseSync } from 'expo-sqlite';
import type { StorageAdapter } from '@couch-to-mcg/core';

const db = openDatabaseSync('couch_to_mcg.db');

export class SQLiteStorage implements StorageAdapter {
  async init(): Promise<void> {
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS kv_store (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  }

  async get<T>(key: string): Promise<T | null> {
    const result = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM kv_store WHERE key = ?',
      [key]
    );
    if (!result) return null;
    try {
      return JSON.parse(result.value) as T;
    } catch {
      return result.value as unknown as T;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    const serialized = JSON.stringify(value);
    await db.runAsync(
      'INSERT OR REPLACE INTO kv_store (key, value) VALUES (?, ?)',
      [key, serialized]
    );
  }

  async remove(key: string): Promise<void> {
    await db.runAsync('DELETE FROM kv_store WHERE key = ?', [key]);
  }

  async clear(): Promise<void> {
    await db.runAsync('DELETE FROM kv_store');
  }

  async getAllKeys(): Promise<string[]> {
    const rows = await db.getAllAsync<{ key: string }>('SELECT key FROM kv_store');
    return rows.map(r => r.key);
  }
}

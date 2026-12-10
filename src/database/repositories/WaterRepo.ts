import type { WaterEntry } from '@domain/model';
import { StorageError } from '@types';
import type { SqliteClient } from '../client';
import type { WaterEntryRow } from '../schema';

export interface WaterRepository {
  insert(entry: Omit<WaterEntry, 'id' | 'deletedAt'>): Promise<WaterEntry>;
  listByLocalDay(localDay: string): Promise<WaterEntry[]>;
  softDeleteLast(localDay: string, deletedAt: number): Promise<WaterEntry | null>;
  clear(): Promise<void>;
}

function mapRowToEntry(row: WaterEntryRow): WaterEntry {
  return {
    id: row.id,
    amountMl: row.amount_ml,
    recordedAt: row.recorded_at,
    localDay: row.local_day,
    deletedAt: row.deleted_at,
  };
}

export class SqliteWaterRepo implements WaterRepository {
  constructor(private readonly db: SqliteClient) {}

  async insert(entry: Omit<WaterEntry, 'id' | 'deletedAt'>): Promise<WaterEntry> {
    try {
      const res = await this.db.execute(
        'INSERT INTO water_entries (amount_ml, recorded_at, local_day, deleted_at) VALUES (?, ?, ?, NULL);',
        [entry.amountMl, entry.recordedAt, entry.localDay],
      );
      const id = res.insertId ?? 0;
      return {
        id,
        amountMl: entry.amountMl,
        recordedAt: entry.recordedAt,
        localDay: entry.localDay,
        deletedAt: null,
      };
    } catch (err) {
      throw new StorageError('Failed to insert water entry.', err);
    }
  }

  async listByLocalDay(localDay: string): Promise<WaterEntry[]> {
    try {
      const res = await this.db.execute<WaterEntryRow>(
        'SELECT * FROM water_entries WHERE local_day = ? AND deleted_at IS NULL ORDER BY recorded_at DESC, id DESC;',
        [localDay],
      );
      return res.rows.map(mapRowToEntry);
    } catch (err) {
      throw new StorageError('Failed to list water entries.', err);
    }
  }

  async softDeleteLast(localDay: string, deletedAt: number): Promise<WaterEntry | null> {
    try {
      const res = await this.db.execute<WaterEntryRow>(
        'SELECT * FROM water_entries WHERE local_day = ? AND deleted_at IS NULL ORDER BY recorded_at DESC, id DESC LIMIT 1;',
        [localDay],
      );
      const latest = res.rows[0];
      if (!latest) {
        return null;
      }
      await this.db.execute(
        'UPDATE water_entries SET deleted_at = ? WHERE id = ?;',
        [deletedAt, latest.id],
      );
      return { ...mapRowToEntry(latest), deletedAt };
    } catch (err) {
      throw new StorageError('Failed to undo water entry.', err);
    }
  }

  async clear(): Promise<void> {
    try {
      await this.db.execute('DELETE FROM water_entries;');
    } catch (err) {
      throw new StorageError('Failed to clear water entries.', err);
    }
  }
}

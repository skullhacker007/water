import type { UserProfile } from '@domain/model';
import { StorageError } from '@types';
import type { SqliteClient } from '../client';
import type { UserProfileRow } from '../schema';

export interface ProfileRepository {
  get(): Promise<UserProfile | null>;
  save(profile: Omit<UserProfile, 'id'>): Promise<UserProfile>;
  clear(): Promise<void>;
}

function mapRowToProfile(row: UserProfileRow): UserProfile {
  return {
    id: 1,
    age: row.age,
    sex: row.sex,
    heightCm: row.height_cm,
    weightKg: row.weight_kg,
    wakeTime: row.wake_time,
    bedTime: row.bed_time,
    preferredLanguage: row.preferred_language,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteProfileRepo implements ProfileRepository {
  constructor(private readonly db: SqliteClient) {}

  async get(): Promise<UserProfile | null> {
    try {
      const res = await this.db.execute<UserProfileRow>(
        'SELECT * FROM user_profile WHERE id = 1;',
      );
      return res.rows[0] ? mapRowToProfile(res.rows[0]) : null;
    } catch (err) {
      throw new StorageError('Failed to read user profile.', err);
    }
  }

  async save(profile: Omit<UserProfile, 'id'>): Promise<UserProfile> {
    try {
      await this.db.execute(
        `INSERT INTO user_profile (
          id, age, sex, height_cm, weight_kg, wake_time, bed_time, preferred_language, created_at, updated_at
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          age = excluded.age,
          sex = excluded.sex,
          height_cm = excluded.height_cm,
          weight_kg = excluded.weight_kg,
          wake_time = excluded.wake_time,
          bed_time = excluded.bed_time,
          preferred_language = excluded.preferred_language,
          updated_at = excluded.updated_at;`,
        [
          profile.age,
          profile.sex,
          profile.heightCm,
          profile.weightKg,
          profile.wakeTime,
          profile.bedTime,
          profile.preferredLanguage,
          profile.createdAt,
          profile.updatedAt,
        ],
      );
      return { id: 1, ...profile };
    } catch (err) {
      throw new StorageError('Failed to save user profile.', err);
    }
  }

  async clear(): Promise<void> {
    try {
      await this.db.execute('DELETE FROM user_profile;');
    } catch (err) {
      throw new StorageError('Failed to clear user profile.', err);
    }
  }
}

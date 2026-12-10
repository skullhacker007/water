import type { AppSettings } from '@domain/model';
import { StorageError } from '@types';
import type { SqliteClient } from '../client';
import type { AppSettingsRow } from '../schema';

export interface SettingsRepository {
  get(): Promise<AppSettings>;
  save(settings: Omit<AppSettings, 'id'>): Promise<AppSettings>;
  clear(): Promise<void>;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  id: 1,
  glassSizeMl: 250,
  dailyWaterGoalMl: null,
  goalIsManual: false,
  voiceEnabled: false,
  soundEnabled: true,
  vibrationEnabled: true,
  remindersEnabled: true,
  aiProvider: null,
  updatedAt: 0,
};

function mapRowToSettings(row: AppSettingsRow): AppSettings {
  return {
    id: 1,
    glassSizeMl: row.glass_size_ml,
    dailyWaterGoalMl: row.daily_water_goal_ml,
    goalIsManual: row.goal_is_manual === 1,
    voiceEnabled: row.voice_enabled === 1,
    soundEnabled: row.sound_enabled === 1,
    vibrationEnabled: row.vibration_enabled === 1,
    remindersEnabled: row.reminders_enabled === 1,
    aiProvider: row.ai_provider,
    updatedAt: row.updated_at,
  };
}

export class SqliteSettingsRepo implements SettingsRepository {
  constructor(private readonly db: SqliteClient) {}

  async get(): Promise<AppSettings> {
    try {
      const res = await this.db.execute<AppSettingsRow>(
        'SELECT * FROM app_settings WHERE id = 1;',
      );
      return res.rows[0] ? mapRowToSettings(res.rows[0]) : { ...DEFAULT_APP_SETTINGS };
    } catch (err) {
      throw new StorageError('Failed to read app settings.', err);
    }
  }

  async save(settings: Omit<AppSettings, 'id'>): Promise<AppSettings> {
    try {
      await this.db.execute(
        `INSERT INTO app_settings (
          id, glass_size_ml, daily_water_goal_ml, goal_is_manual,
          voice_enabled, sound_enabled, vibration_enabled, reminders_enabled,
          ai_provider, updated_at
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          glass_size_ml = excluded.glass_size_ml,
          daily_water_goal_ml = excluded.daily_water_goal_ml,
          goal_is_manual = excluded.goal_is_manual,
          voice_enabled = excluded.voice_enabled,
          sound_enabled = excluded.sound_enabled,
          vibration_enabled = excluded.vibration_enabled,
          reminders_enabled = excluded.reminders_enabled,
          ai_provider = excluded.ai_provider,
          updated_at = excluded.updated_at;`,
        [
          settings.glassSizeMl,
          settings.dailyWaterGoalMl,
          settings.goalIsManual ? 1 : 0,
          settings.voiceEnabled ? 1 : 0,
          settings.soundEnabled ? 1 : 0,
          settings.vibrationEnabled ? 1 : 0,
          settings.remindersEnabled ? 1 : 0,
          settings.aiProvider,
          settings.updatedAt,
        ],
      );
      return { id: 1, ...settings };
    } catch (err) {
      throw new StorageError('Failed to save app settings.', err);
    }
  }

  async clear(): Promise<void> {
    try {
      await this.db.execute('DELETE FROM app_settings;');
    } catch (err) {
      throw new StorageError('Failed to clear app settings.', err);
    }
  }
}

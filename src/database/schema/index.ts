import type {
  LanguagePreference,
  ReminderEventStatus,
  ReminderGeneratedFrom,
  ReminderType,
  Sex,
} from '@domain/model';

export interface UserProfileRow {
  id: 1;
  age: number | null;
  sex: Sex | null;
  height_cm: number | null;
  weight_kg: number | null;
  wake_time: string;
  bed_time: string;
  preferred_language: LanguagePreference;
  created_at: number;
  updated_at: number;
}

export interface AppSettingsRow {
  id: 1;
  glass_size_ml: number;
  daily_water_goal_ml: number | null;
  goal_is_manual: number;
  voice_enabled: number;
  sound_enabled: number;
  vibration_enabled: number;
  reminders_enabled: number;
  ai_provider: string | null;
  updated_at: number;
}

export interface WaterEntryRow {
  id: number;
  amount_ml: number;
  recorded_at: number;
  local_day: string;
  deleted_at: number | null;
}

export interface ReminderRow {
  id: string;
  title: string;
  reminder_type: ReminderType;
  scheduled_time: string;
  repeat_rule: string;
  enabled: number;
  voice_enabled: number;
  generated_from: ReminderGeneratedFrom;
  created_at: number;
  updated_at: number;
}

export interface ReminderEventRow {
  id: number;
  reminder_id: string;
  scheduled_for: number;
  event_status: ReminderEventStatus;
  completed_at: number | null;
}

export interface SchemaMetaRow {
  version: number;
}

export const SCHEMA_STATEMENTS = {
  userProfile: `
    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      age INTEGER CHECK (age IS NULL OR (age BETWEEN 5 AND 120)),
      sex TEXT CHECK (sex IS NULL OR sex IN ('male','female','other','prefer_not_to_say')),
      height_cm REAL,
      weight_kg REAL CHECK (weight_kg IS NULL OR weight_kg > 0),
      wake_time TEXT NOT NULL,
      bed_time TEXT NOT NULL,
      preferred_language TEXT NOT NULL CHECK (preferred_language IN ('en','te','both')),
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `,
  appSettings: `
    CREATE TABLE IF NOT EXISTS app_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      glass_size_ml INTEGER NOT NULL DEFAULT 250 CHECK (glass_size_ml BETWEEN 50 AND 1000),
      daily_water_goal_ml INTEGER CHECK (daily_water_goal_ml IS NULL OR daily_water_goal_ml > 0),
      goal_is_manual INTEGER NOT NULL DEFAULT 0 CHECK (goal_is_manual IN (0, 1)),
      voice_enabled INTEGER NOT NULL DEFAULT 0 CHECK (voice_enabled IN (0, 1)),
      sound_enabled INTEGER NOT NULL DEFAULT 1 CHECK (sound_enabled IN (0, 1)),
      vibration_enabled INTEGER NOT NULL DEFAULT 1 CHECK (vibration_enabled IN (0, 1)),
      reminders_enabled INTEGER NOT NULL DEFAULT 1 CHECK (reminders_enabled IN (0, 1)),
      ai_provider TEXT,
      updated_at INTEGER NOT NULL
    );
  `,
  waterEntries: `
    CREATE TABLE IF NOT EXISTS water_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount_ml INTEGER NOT NULL CHECK (amount_ml > 0),
      recorded_at INTEGER NOT NULL,
      local_day TEXT NOT NULL,
      deleted_at INTEGER
    );
  `,
  waterEntriesIndex: `
    CREATE INDEX IF NOT EXISTS idx_water_local_day
    ON water_entries(local_day) WHERE deleted_at IS NULL;
  `,
  reminders: `
    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      reminder_type TEXT NOT NULL CHECK (reminder_type IN ('wake','hydration','sleep_prep','bedtime','custom')),
      scheduled_time TEXT NOT NULL,
      repeat_rule TEXT NOT NULL DEFAULT 'daily',
      enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0, 1)),
      voice_enabled INTEGER NOT NULL DEFAULT 0 CHECK (voice_enabled IN (0, 1)),
      generated_from TEXT NOT NULL DEFAULT 'auto' CHECK (generated_from IN ('auto','user')),
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
  `,
  reminderEvents: `
    CREATE TABLE IF NOT EXISTS reminder_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reminder_id TEXT NOT NULL REFERENCES reminders(id) ON DELETE CASCADE,
      scheduled_for INTEGER NOT NULL,
      event_status TEXT NOT NULL CHECK (event_status IN ('fired','completed','snoozed','dismissed','skipped','missed')),
      completed_at INTEGER,
      UNIQUE (reminder_id, scheduled_for)
    );
  `,
  schemaMeta: `
    CREATE TABLE IF NOT EXISTS schema_meta (
      version INTEGER NOT NULL
    );
  `,
} as const;

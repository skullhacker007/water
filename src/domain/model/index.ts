export type Sex = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export type LanguagePreference = 'en' | 'te' | 'both';

export interface UserProfile {
  id: 1;
  age: number | null;
  sex: Sex | null;
  heightCm: number | null;
  weightKg: number | null;
  wakeTime: string; // 'HH:MM' local
  bedTime: string; // 'HH:MM' local
  preferredLanguage: LanguagePreference;
  createdAt: number; // epoch ms UTC
  updatedAt: number; // epoch ms UTC
}

export interface AppSettings {
  id: 1;
  glassSizeMl: number;
  dailyWaterGoalMl: number | null;
  goalIsManual: boolean;
  voiceEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  remindersEnabled: boolean;
  aiProvider: string | null;
  updatedAt: number; // epoch ms UTC
}

export interface WaterEntry {
  id: number;
  amountMl: number;
  recordedAt: number; // epoch ms UTC
  localDay: string; // 'YYYY-MM-DD' local at write time
  deletedAt: number | null; // epoch ms UTC when soft-deleted
}

export type ReminderType =
  | 'wake'
  | 'hydration'
  | 'sleep_prep'
  | 'bedtime'
  | 'custom';

export type ReminderGeneratedFrom = 'auto' | 'user';

export interface Reminder {
  id: string;
  title: string;
  reminderType: ReminderType;
  scheduledTime: string; // 'HH:MM' local
  repeatRule: string; // e.g. 'daily'
  enabled: boolean;
  voiceEnabled: boolean;
  generatedFrom: ReminderGeneratedFrom;
  createdAt: number;
  updatedAt: number;
}

export type ReminderEventStatus =
  | 'fired'
  | 'completed'
  | 'snoozed'
  | 'dismissed'
  | 'skipped'
  | 'missed';

export interface ReminderEvent {
  id: number;
  reminderId: string;
  scheduledFor: number; // epoch ms UTC
  eventStatus: ReminderEventStatus;
  completedAt: number | null;
}

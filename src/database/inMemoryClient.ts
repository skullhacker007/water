import type { QueryResult, SqlParam, SqliteClient } from './client';
import type {
  AppSettingsRow,
  ReminderEventRow,
  ReminderRow,
  SchemaMetaRow,
  UserProfileRow,
  WaterEntryRow,
} from './schema';

const VALID_SEX = new Set(['male', 'female', 'other', 'prefer_not_to_say']);
const VALID_LANG = new Set(['en', 'te', 'both']);
const VALID_REMINDER_TYPE = new Set([
  'wake',
  'hydration',
  'sleep_prep',
  'bedtime',
  'custom',
]);
const VALID_EVENT_STATUS = new Set([
  'fired',
  'completed',
  'snoozed',
  'dismissed',
  'skipped',
  'missed',
]);

/**
 * In-memory SQLite fake implementing SqliteClient for repository/migration tests
 * and offline dev fallback until ADR-003 native SQLite driver is wired.
 */
export class InMemorySqliteClient implements SqliteClient {
  private tables = new Set<string>();
  private userProfile: UserProfileRow[] = [];
  private appSettings: AppSettingsRow[] = [];
  private waterEntries: WaterEntryRow[] = [];
  private reminders: ReminderRow[] = [];
  private reminderEvents: ReminderEventRow[] = [];
  private schemaMeta: SchemaMetaRow[] = [];
  private nextWaterId = 1;
  private nextEventId = 1;
  public foreignKeysEnabled = false;
  public journalMode = 'delete';

  async execute<T = Record<string, unknown>>(
    sql: string,
    params: ReadonlyArray<SqlParam> = [],
  ): Promise<QueryResult<T>> {
    const norm = sql.trim().replace(/\s+/g, ' ');
    const upper = norm.toUpperCase();

    if (upper.startsWith('PRAGMA FOREIGN_KEYS')) {
      this.foreignKeysEnabled = upper.includes('ON');
      return { rows: [], rowsAffected: 0 };
    }
    if (upper.startsWith('PRAGMA JOURNAL_MODE')) {
      if (upper.includes('WAL')) {
        this.journalMode = 'wal';
      }
      return { rows: [], rowsAffected: 0 };
    }

    if (upper.startsWith('CREATE TABLE')) {
      const match = /CREATE TABLE(?:\s+IF NOT EXISTS)?\s+(\w+)/i.exec(norm);
      if (match) {
        this.tables.add(match[1].toLowerCase());
      }
      return { rows: [], rowsAffected: 0 };
    }
    if (upper.startsWith('CREATE INDEX')) {
      return { rows: [], rowsAffected: 0 };
    }

    // schema_meta
    if (upper.includes('FROM SCHEMA_META')) {
      const maxVer =
        this.schemaMeta.length > 0
          ? Math.max(...this.schemaMeta.map(r => r.version))
          : null;
      return {
        rows: [{ version: maxVer } as unknown as T],
        rowsAffected: 0,
      };
    }
    if (upper.startsWith('DELETE FROM SCHEMA_META')) {
      const count = this.schemaMeta.length;
      this.schemaMeta = [];
      return { rows: [], rowsAffected: count };
    }
    if (upper.startsWith('INSERT INTO SCHEMA_META')) {
      this.schemaMeta.push({ version: Number(params[0]) });
      return { rows: [], rowsAffected: 1 };
    }

    // user_profile
    if (upper.startsWith('SELECT * FROM USER_PROFILE')) {
      return {
        rows: this.userProfile.map(r => ({ ...r })) as unknown as T[],
        rowsAffected: 0,
      };
    }
    if (upper.startsWith('INSERT INTO USER_PROFILE')) {
      const [
        age,
        sex,
        height_cm,
        weight_kg,
        wake_time,
        bed_time,
        preferred_language,
        created_at,
        updated_at,
      ] = params;
      if (age !== null && (Number(age) < 5 || Number(age) > 120)) {
        throw new Error('CHECK constraint failed: age');
      }
      if (sex !== null && !VALID_SEX.has(String(sex))) {
        throw new Error('CHECK constraint failed: sex');
      }
      if (weight_kg !== null && Number(weight_kg) <= 0) {
        throw new Error('CHECK constraint failed: weight_kg');
      }
      if (!VALID_LANG.has(String(preferred_language))) {
        throw new Error('CHECK constraint failed: preferred_language');
      }
      const row: UserProfileRow = {
        id: 1,
        age: age as number | null,
        sex: sex as UserProfileRow['sex'],
        height_cm: height_cm as number | null,
        weight_kg: weight_kg as number | null,
        wake_time: String(wake_time),
        bed_time: String(bed_time),
        preferred_language: preferred_language as UserProfileRow['preferred_language'],
        created_at: Number(created_at),
        updated_at: Number(updated_at),
      };
      if (this.userProfile.length > 0) {
        row.created_at = this.userProfile[0].created_at;
        this.userProfile[0] = row;
      } else {
        this.userProfile.push(row);
      }
      return { rows: [], rowsAffected: 1, insertId: 1 };
    }
    if (upper.startsWith('DELETE FROM USER_PROFILE')) {
      const count = this.userProfile.length;
      this.userProfile = [];
      return { rows: [], rowsAffected: count };
    }

    // app_settings
    if (upper.startsWith('SELECT * FROM APP_SETTINGS')) {
      return {
        rows: this.appSettings.map(r => ({ ...r })) as unknown as T[],
        rowsAffected: 0,
      };
    }
    if (upper.startsWith('INSERT INTO APP_SETTINGS')) {
      const [
        glass_size_ml,
        daily_water_goal_ml,
        goal_is_manual,
        voice_enabled,
        sound_enabled,
        vibration_enabled,
        reminders_enabled,
        ai_provider,
        updated_at,
      ] = params;
      const gSize = Number(glass_size_ml);
      if (gSize < 50 || gSize > 1000) {
        throw new Error('CHECK constraint failed: glass_size_ml');
      }
      if (daily_water_goal_ml !== null && Number(daily_water_goal_ml) <= 0) {
        throw new Error('CHECK constraint failed: daily_water_goal_ml');
      }
      const row: AppSettingsRow = {
        id: 1,
        glass_size_ml: gSize,
        daily_water_goal_ml: daily_water_goal_ml as number | null,
        goal_is_manual: Number(goal_is_manual),
        voice_enabled: Number(voice_enabled),
        sound_enabled: Number(sound_enabled),
        vibration_enabled: Number(vibration_enabled),
        reminders_enabled: Number(reminders_enabled),
        ai_provider: ai_provider as string | null,
        updated_at: Number(updated_at),
      };
      this.appSettings = [row];
      return { rows: [], rowsAffected: 1, insertId: 1 };
    }
    if (upper.startsWith('DELETE FROM APP_SETTINGS')) {
      const count = this.appSettings.length;
      this.appSettings = [];
      return { rows: [], rowsAffected: count };
    }

    // water_entries
    if (upper.startsWith('INSERT INTO WATER_ENTRIES')) {
      const [amount_ml, recorded_at, local_day] = params;
      if (Number(amount_ml) <= 0) {
        throw new Error('CHECK constraint failed: amount_ml');
      }
      const id = this.nextWaterId++;
      this.waterEntries.push({
        id,
        amount_ml: Number(amount_ml),
        recorded_at: Number(recorded_at),
        local_day: String(local_day),
        deleted_at: null,
      });
      return { rows: [], rowsAffected: 1, insertId: id };
    }
    if (upper.startsWith('SELECT * FROM WATER_ENTRIES')) {
      const localDay = String(params[0]);
      let rows = this.waterEntries
        .filter(e => e.local_day === localDay && e.deleted_at === null)
        .sort((a, b) => b.recorded_at - a.recorded_at || b.id - a.id);
      if (upper.includes('LIMIT 1')) {
        rows = rows.slice(0, 1);
      }
      return {
        rows: rows.map(r => ({ ...r })) as unknown as T[],
        rowsAffected: 0,
      };
    }
    if (upper.startsWith('UPDATE WATER_ENTRIES SET DELETED_AT')) {
      const [deleted_at, id] = params;
      const target = this.waterEntries.find(e => e.id === Number(id));
      if (target) {
        target.deleted_at = Number(deleted_at);
        return { rows: [], rowsAffected: 1 };
      }
      return { rows: [], rowsAffected: 0 };
    }
    if (upper.startsWith('DELETE FROM WATER_ENTRIES')) {
      const count = this.waterEntries.length;
      this.waterEntries = [];
      return { rows: [], rowsAffected: count };
    }

    // reminders
    if (upper.startsWith('SELECT * FROM REMINDERS WHERE ID =')) {
      const id = String(params[0]);
      const found = this.reminders.filter(r => r.id === id);
      return {
        rows: found.map(r => ({ ...r })) as unknown as T[],
        rowsAffected: 0,
      };
    }
    if (upper.startsWith('SELECT * FROM REMINDERS')) {
      const sorted = [...this.reminders].sort(
        (a, b) =>
          a.scheduled_time.localeCompare(b.scheduled_time) ||
          a.id.localeCompare(b.id),
      );
      return {
        rows: sorted.map(r => ({ ...r })) as unknown as T[],
        rowsAffected: 0,
      };
    }
    if (upper.startsWith('INSERT INTO REMINDERS')) {
      const [
        id,
        title,
        reminder_type,
        scheduled_time,
        repeat_rule,
        enabled,
        voice_enabled,
        generated_from,
        created_at,
        updated_at,
      ] = params;
      if (!VALID_REMINDER_TYPE.has(String(reminder_type))) {
        throw new Error('CHECK constraint failed: reminder_type');
      }
      const idx = this.reminders.findIndex(r => r.id === String(id));
      const row: ReminderRow = {
        id: String(id),
        title: String(title),
        reminder_type: reminder_type as ReminderRow['reminder_type'],
        scheduled_time: String(scheduled_time),
        repeat_rule: String(repeat_rule),
        enabled: Number(enabled),
        voice_enabled: Number(voice_enabled),
        generated_from: generated_from as ReminderRow['generated_from'],
        created_at: idx >= 0 ? this.reminders[idx].created_at : Number(created_at),
        updated_at: Number(updated_at),
      };
      if (idx >= 0) {
        this.reminders[idx] = row;
      } else {
        this.reminders.push(row);
      }
      return { rows: [], rowsAffected: 1 };
    }
    if (upper.startsWith('DELETE FROM REMINDERS WHERE ID =')) {
      const id = String(params[0]);
      const before = this.reminders.length;
      this.reminders = this.reminders.filter(r => r.id !== id);
      if (this.foreignKeysEnabled) {
        this.reminderEvents = this.reminderEvents.filter(e => e.reminder_id !== id);
      }
      return { rows: [], rowsAffected: before - this.reminders.length };
    }
    if (upper.startsWith('DELETE FROM REMINDERS')) {
      const count = this.reminders.length;
      this.reminders = [];
      return { rows: [], rowsAffected: count };
    }

    // reminder_events
    if (upper.startsWith('INSERT INTO REMINDER_EVENTS')) {
      const [reminder_id, scheduled_for, event_status, completed_at] = params;
      if (!VALID_EVENT_STATUS.has(String(event_status))) {
        throw new Error('CHECK constraint failed: event_status');
      }
      if (
        this.foreignKeysEnabled &&
        !this.reminders.some(r => r.id === String(reminder_id))
      ) {
        throw new Error('FOREIGN KEY constraint failed');
      }
      const existingIdx = this.reminderEvents.findIndex(
        e =>
          e.reminder_id === String(reminder_id) &&
          e.scheduled_for === Number(scheduled_for),
      );
      if (existingIdx >= 0) {
        this.reminderEvents[existingIdx] = {
          ...this.reminderEvents[existingIdx],
          event_status: event_status as ReminderEventRow['event_status'],
          completed_at: completed_at as number | null,
        };
        return { rows: [], rowsAffected: 1 };
      }
      const id = this.nextEventId++;
      this.reminderEvents.push({
        id,
        reminder_id: String(reminder_id),
        scheduled_for: Number(scheduled_for),
        event_status: event_status as ReminderEventRow['event_status'],
        completed_at: completed_at as number | null,
      });
      return { rows: [], rowsAffected: 1, insertId: id };
    }
    if (upper.includes('FROM REMINDER_EVENTS WHERE REMINDER_ID = ? AND SCHEDULED_FOR = ?')) {
      const [reminder_id, scheduled_for] = params;
      const rows = this.reminderEvents.filter(
        e =>
          e.reminder_id === String(reminder_id) &&
          e.scheduled_for === Number(scheduled_for),
      );
      return {
        rows: rows.map(r => ({ ...r })) as unknown as T[],
        rowsAffected: 0,
      };
    }
    if (upper.includes('FROM REMINDER_EVENTS WHERE REMINDER_ID = ?')) {
      const reminder_id = String(params[0]);
      const rows = this.reminderEvents
        .filter(e => e.reminder_id === reminder_id)
        .sort((a, b) => b.scheduled_for - a.scheduled_for);
      return {
        rows: rows.map(r => ({ ...r })) as unknown as T[],
        rowsAffected: 0,
      };
    }
    if (upper.startsWith('DELETE FROM REMINDER_EVENTS')) {
      const count = this.reminderEvents.length;
      this.reminderEvents = [];
      return { rows: [], rowsAffected: count };
    }

    throw new Error(`InMemorySqliteClient: unsupported SQL "${norm}"`);
  }

  async transaction<T>(fn: (tx: SqliteClient) => Promise<T>): Promise<T> {
    return fn(this);
  }

  async close(): Promise<void> {
    // No-op for in-memory fake
  }

  hasTable(name: string): boolean {
    return this.tables.has(name.toLowerCase());
  }
}

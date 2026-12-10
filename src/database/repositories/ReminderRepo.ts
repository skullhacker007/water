import type {
  Reminder,
  ReminderEvent,
  ReminderEventStatus,
} from '@domain/model';
import { StorageError } from '@types';
import type { SqliteClient } from '../client';
import type { ReminderEventRow, ReminderRow } from '../schema';

export interface ReminderRepository {
  listAll(): Promise<Reminder[]>;
  getById(id: string): Promise<Reminder | null>;
  upsert(reminder: Reminder): Promise<Reminder>;
  remove(id: string): Promise<void>;
  recordEvent(input: {
    reminderId: string;
    scheduledFor: number;
    eventStatus: ReminderEventStatus;
    completedAt?: number | null;
  }): Promise<ReminderEvent>;
  listEventsForReminder(reminderId: string): Promise<ReminderEvent[]>;
  clear(): Promise<void>;
}

function mapRowToReminder(row: ReminderRow): Reminder {
  return {
    id: row.id,
    title: row.title,
    reminderType: row.reminder_type,
    scheduledTime: row.scheduled_time,
    repeatRule: row.repeat_rule,
    enabled: row.enabled === 1,
    voiceEnabled: row.voice_enabled === 1,
    generatedFrom: row.generated_from,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRowToEvent(row: ReminderEventRow): ReminderEvent {
  return {
    id: row.id,
    reminderId: row.reminder_id,
    scheduledFor: row.scheduled_for,
    eventStatus: row.event_status,
    completedAt: row.completed_at,
  };
}

export class SqliteReminderRepo implements ReminderRepository {
  constructor(private readonly db: SqliteClient) {}

  async listAll(): Promise<Reminder[]> {
    try {
      const res = await this.db.execute<ReminderRow>(
        'SELECT * FROM reminders ORDER BY scheduled_time ASC, id ASC;',
      );
      return res.rows.map(mapRowToReminder);
    } catch (err) {
      throw new StorageError('Failed to list reminders.', err);
    }
  }

  async getById(id: string): Promise<Reminder | null> {
    try {
      const res = await this.db.execute<ReminderRow>(
        'SELECT * FROM reminders WHERE id = ?;',
        [id],
      );
      return res.rows[0] ? mapRowToReminder(res.rows[0]) : null;
    } catch (err) {
      throw new StorageError('Failed to get reminder.', err);
    }
  }

  async upsert(reminder: Reminder): Promise<Reminder> {
    try {
      await this.db.execute(
        `INSERT INTO reminders (
          id, title, reminder_type, scheduled_time, repeat_rule,
          enabled, voice_enabled, generated_from, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          reminder_type = excluded.reminder_type,
          scheduled_time = excluded.scheduled_time,
          repeat_rule = excluded.repeat_rule,
          enabled = excluded.enabled,
          voice_enabled = excluded.voice_enabled,
          generated_from = excluded.generated_from,
          updated_at = excluded.updated_at;`,
        [
          reminder.id,
          reminder.title,
          reminder.reminderType,
          reminder.scheduledTime,
          reminder.repeatRule,
          reminder.enabled ? 1 : 0,
          reminder.voiceEnabled ? 1 : 0,
          reminder.generatedFrom,
          reminder.createdAt,
          reminder.updatedAt,
        ],
      );
      return reminder;
    } catch (err) {
      throw new StorageError('Failed to save reminder.', err);
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await this.db.execute('DELETE FROM reminders WHERE id = ?;', [id]);
    } catch (err) {
      throw new StorageError('Failed to delete reminder.', err);
    }
  }

  async recordEvent(input: {
    reminderId: string;
    scheduledFor: number;
    eventStatus: ReminderEventStatus;
    completedAt?: number | null;
  }): Promise<ReminderEvent> {
    try {
      const completedAt = input.completedAt ?? null;
      await this.db.execute(
        `INSERT INTO reminder_events (reminder_id, scheduled_for, event_status, completed_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(reminder_id, scheduled_for) DO UPDATE SET
           event_status = excluded.event_status,
           completed_at = excluded.completed_at;`,
        [input.reminderId, input.scheduledFor, input.eventStatus, completedAt],
      );
      const res = await this.db.execute<ReminderEventRow>(
        'SELECT * FROM reminder_events WHERE reminder_id = ? AND scheduled_for = ?;',
        [input.reminderId, input.scheduledFor],
      );
      if (!res.rows[0]) {
        throw new StorageError('Recorded reminder event could not be read back.');
      }
      return mapRowToEvent(res.rows[0]);
    } catch (err) {
      if (err instanceof StorageError) {
        throw err;
      }
      throw new StorageError('Failed to record reminder event.', err);
    }
  }

  async listEventsForReminder(reminderId: string): Promise<ReminderEvent[]> {
    try {
      const res = await this.db.execute<ReminderEventRow>(
        'SELECT * FROM reminder_events WHERE reminder_id = ? ORDER BY scheduled_for DESC;',
        [reminderId],
      );
      return res.rows.map(mapRowToEvent);
    } catch (err) {
      throw new StorageError('Failed to list reminder events.', err);
    }
  }

  async clear(): Promise<void> {
    try {
      await this.db.execute('DELETE FROM reminder_events;');
      await this.db.execute('DELETE FROM reminders;');
    } catch (err) {
      throw new StorageError('Failed to clear reminders.', err);
    }
  }
}

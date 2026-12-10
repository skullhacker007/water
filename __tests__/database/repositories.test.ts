import {
  InMemorySqliteClient,
  SqliteProfileRepo,
  SqliteReminderRepo,
  SqliteSettingsRepo,
  SqliteWaterRepo,
  configureSqliteConnection,
  runMigrations,
} from '@database';
import { StorageError } from '@types';

describe('database/migrations and repositories', () => {
  let db: InMemorySqliteClient;

  beforeEach(async () => {
    db = new InMemorySqliteClient();
    await configureSqliteConnection(db);
    await runMigrations(db);
  });

  test('configures WAL + foreign keys and runs migration 0001 idempotently', async () => {
    expect(db.foreignKeysEnabled).toBe(true);
    expect(db.journalMode).toBe('wal');
    expect(db.hasTable('user_profile')).toBe(true);
    expect(db.hasTable('water_entries')).toBe(true);

    const ver = await runMigrations(db);
    expect(ver).toBe(1);
  });

  test('ProfileRepo saves and reads single-user row', async () => {
    const repo = new SqliteProfileRepo(db);
    expect(await repo.get()).toBeNull();

    await repo.save({
      age: 28,
      sex: 'male',
      heightCm: 175,
      weightKg: 72,
      wakeTime: '09:00',
      bedTime: '22:00',
      preferredLanguage: 'en',
      createdAt: 1000,
      updatedAt: 1000,
    });

    const loaded = await repo.get();
    expect(loaded?.id).toBe(1);
    expect(loaded?.wakeTime).toBe('09:00');
  });

  test('SettingsRepo enforces CHECK constraints and returns defaults', async () => {
    const repo = new SqliteSettingsRepo(db);
    const defaults = await repo.get();
    expect(defaults.glassSizeMl).toBe(250);

    await expect(
      repo.save({
        glassSizeMl: 10, // violates CHECK (50..1000)
        dailyWaterGoalMl: 2500,
        goalIsManual: false,
        voiceEnabled: false,
        soundEnabled: true,
        vibrationEnabled: true,
        remindersEnabled: true,
        aiProvider: null,
        updatedAt: 1000,
      }),
    ).rejects.toThrow(StorageError);
  });

  test('WaterRepo inserts and soft-deletes last entry for undo', async () => {
    const repo = new SqliteWaterRepo(db);
    await repo.insert({
      amountMl: 250,
      recordedAt: 1000,
      localDay: '2026-12-10',
    });
    await repo.insert({
      amountMl: 300,
      recordedAt: 2000,
      localDay: '2026-12-10',
    });

    const beforeUndo = await repo.listByLocalDay('2026-12-10');
    expect(beforeUndo).toHaveLength(2);

    const undone = await repo.softDeleteLast('2026-12-10', 3000);
    expect(undone?.amountMl).toBe(300);

    const afterUndo = await repo.listByLocalDay('2026-12-10');
    expect(afterUndo).toHaveLength(1);
    expect(afterUndo[0].amountMl).toBe(250);
  });

  test('ReminderRepo enforces UNIQUE(reminder_id, scheduled_for) on events', async () => {
    const repo = new SqliteReminderRepo(db);
    await repo.upsert({
      id: 'r1',
      title: 'Morning',
      reminderType: 'hydration',
      scheduledTime: '09:30',
      repeatRule: 'daily',
      enabled: true,
      voiceEnabled: false,
      generatedFrom: 'auto',
      createdAt: 1000,
      updatedAt: 1000,
    });

    await repo.recordEvent({
      reminderId: 'r1',
      scheduledFor: 5000,
      eventStatus: 'fired',
    });
    await repo.recordEvent({
      reminderId: 'r1',
      scheduledFor: 5000,
      eventStatus: 'completed',
      completedAt: 5500,
    });

    const events = await repo.listEventsForReminder('r1');
    expect(events).toHaveLength(1);
    expect(events[0].eventStatus).toBe('completed');
  });
});

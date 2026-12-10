import {
  InMemorySqliteClient,
  SqliteProfileRepo,
  SqliteReminderRepo,
  SqliteSettingsRepo,
  SqliteWaterRepo,
  configureSqliteConnection,
  runMigrations,
} from '@database';
import type { AlarmPort, RegisteredAlarm, ScheduleAlarmRequest } from '@platform/alarms';
import { AiUnavailableError, NoopAiProvider } from '@platform/ai';
import { askAiAssistant, buildAiContext } from '@services/ai';
import { logWater, undoLast } from '@services/hydration';
import { createReminder, reconcileAlarms } from '@services/reminders';

class FakeAlarmPort implements AlarmPort {
  public registered = new Map<number, ScheduleAlarmRequest>();

  async schedule(req: ScheduleAlarmRequest): Promise<void> {
    this.registered.set(req.id, req);
  }
  async cancel(id: number): Promise<void> {
    this.registered.delete(id);
  }
  async cancelAll(): Promise<void> {
    this.registered.clear();
  }
  async listRegistered(): Promise<RegisteredAlarm[]> {
    return Array.from(this.registered.values()).map(r => ({
      id: r.id,
      fireAtEpochMs: r.fireAtEpochMs,
    }));
  }
  async canScheduleExact(): Promise<boolean> {
    return true;
  }
  async openExactAlarmSettings(): Promise<void> {}
}

describe('services', () => {
  let db: InMemorySqliteClient;
  let reminderRepo: SqliteReminderRepo;
  let settingsRepo: SqliteSettingsRepo;
  let profileRepo: SqliteProfileRepo;
  let waterRepo: SqliteWaterRepo;
  let alarmPort: FakeAlarmPort;

  beforeEach(async () => {
    db = new InMemorySqliteClient();
    await configureSqliteConnection(db);
    await runMigrations(db);
    reminderRepo = new SqliteReminderRepo(db);
    settingsRepo = new SqliteSettingsRepo(db);
    profileRepo = new SqliteProfileRepo(db);
    waterRepo = new SqliteWaterRepo(db);
    alarmPort = new FakeAlarmPort();
  });

  test('reconcileAlarms is idempotent across repeated calls', async () => {
    await createReminder(reminderRepo, {
      id: 'rem-1',
      title: 'Drink water',
      reminderType: 'hydration',
      scheduledTime: '10:30',
    });

    const nowMs = new Date(2026, 11, 10, 8, 0, 0).getTime();

    const first = await reconcileAlarms({
      reminderRepo,
      settingsRepo,
      profileRepo,
      alarmPort,
      nowMs,
      horizonDays: 2,
    });
    expect(first.scheduled).toBe(2);
    expect(first.cancelled).toBe(0);

    const second = await reconcileAlarms({
      reminderRepo,
      settingsRepo,
      profileRepo,
      alarmPort,
      nowMs,
      horizonDays: 2,
    });
    expect(second.scheduled).toBe(0);
    expect(second.cancelled).toBe(0);
    expect(second.kept).toBe(2);
  });

  test('logWater and undoLast recompute daily total from repository', async () => {
    const nowMs = new Date(2026, 11, 10, 12, 0, 0).getTime();
    const afterAdd = await logWater(waterRepo, { amountMl: 250, nowMs });
    expect(afterAdd.totalMl).toBe(250);

    const afterSecond = await logWater(waterRepo, { amountMl: 300, nowMs: nowMs + 1000 });
    expect(afterSecond.totalMl).toBe(550);

    const afterUndo = await undoLast(waterRepo, { nowMs: nowMs + 2000 });
    expect(afterUndo.totalMl).toBe(250);
  });

  test('askAiAssistant enforces consent and allowlist', async () => {
    const provider = new NoopAiProvider();
    await expect(
      askAiAssistant({
        provider,
        consentGranted: false,
        prompt: 'Give me a tip',
        source: { dailyGoalMl: 2500, weightKg: 70 },
        allowlist: ['dailyGoalMl'],
      }),
    ).rejects.toThrow(AiUnavailableError);

    const ctx = buildAiContext(
      { dailyGoalMl: 2500, todayTotalMl: 500, weightKg: 70, age: 30 },
      ['dailyGoalMl'],
    );
    expect(ctx).toEqual({ dailyGoalMl: 2500 });
    expect((ctx as Record<string, unknown>).weightKg).toBeUndefined();
  });
});

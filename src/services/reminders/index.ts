import type {
  ProfileRepository,
  ReminderRepository,
  SettingsRepository,
} from '@database/repositories';
import type { Reminder, ReminderEvent, ReminderType } from '@domain/model';
import {
  expandRemindersForHorizon,
  generateRoutineSchedule,
  isTimeInSleepWindow,
  parseLocalTime,
} from '@domain/schedule';
import type { AlarmPort } from '@platform/alarms';
import { ValidationError } from '@types';
import { generateId } from '@utils';

export interface CreateReminderInput {
  id?: string;
  title: string;
  reminderType: ReminderType;
  scheduledTime: string;
  repeatRule?: string;
  enabled?: boolean;
  voiceEnabled?: boolean;
  generatedFrom?: 'auto' | 'user';
  allowSleepWindow?: boolean;
}

export async function createReminder(
  repo: ReminderRepository,
  input: CreateReminderInput,
  options?: { wakeTime?: string; bedTime?: string; nowMs?: number },
): Promise<Reminder> {
  const title = input.title.trim();
  if (!title) {
    throw new ValidationError('Reminder title is required.');
  }
  parseLocalTime(input.scheduledTime);

  if (
    !input.allowSleepWindow &&
    options?.wakeTime &&
    options?.bedTime &&
    (input.reminderType === 'hydration' || input.reminderType === 'custom') &&
    isTimeInSleepWindow(input.scheduledTime, options.wakeTime, options.bedTime)
  ) {
    throw new ValidationError(
      'Reminder falls inside the configured sleep window. Confirm to override.',
    );
  }

  const nowMs = options?.nowMs ?? Date.now();
  const reminder: Reminder = {
    id: input.id ?? generateId('rem'),
    title,
    reminderType: input.reminderType,
    scheduledTime: input.scheduledTime,
    repeatRule: input.repeatRule ?? 'daily',
    enabled: input.enabled ?? true,
    voiceEnabled: input.voiceEnabled ?? false,
    generatedFrom: input.generatedFrom ?? 'user',
    createdAt: nowMs,
    updatedAt: nowMs,
  };

  return repo.upsert(reminder);
}

export interface ReconcileAlarmsResult {
  scheduled: number;
  cancelled: number;
  kept: number;
}

/**
 * Idempotently reconciles desired alarms (from SQLite + domain/schedule)
 * against currently registered alarms on AlarmPort.
 */
export async function reconcileAlarms(deps: {
  reminderRepo: ReminderRepository;
  settingsRepo: SettingsRepository;
  profileRepo: ProfileRepository;
  alarmPort: AlarmPort;
  nowMs?: number;
  horizonDays?: number;
}): Promise<ReconcileAlarmsResult> {
  const nowMs = deps.nowMs ?? Date.now();
  const horizonDays = deps.horizonDays ?? 2;

  const [settings, profile, reminders, registered] = await Promise.all([
    deps.settingsRepo.get(),
    deps.profileRepo.get(),
    deps.reminderRepo.listAll(),
    deps.alarmPort.listRegistered(),
  ]);

  const desired = settings.remindersEnabled
    ? expandRemindersForHorizon(reminders, nowMs, horizonDays, {
        wakeTime: profile?.wakeTime,
        bedTime: profile?.bedTime,
      })
    : [];

  const desiredById = new Map(desired.map(item => [item.alarmId, item]));
  const registeredById = new Map(registered.map(item => [item.id, item]));

  let cancelled = 0;
  let scheduled = 0;
  let kept = 0;

  for (const reg of registered) {
    const match = desiredById.get(reg.id);
    if (!match || match.fireAtEpochMs !== reg.fireAtEpochMs) {
      await deps.alarmPort.cancel(reg.id);
      cancelled += 1;
    }
  }

  for (const item of desired) {
    const existing = registeredById.get(item.alarmId);
    if (existing && existing.fireAtEpochMs === item.fireAtEpochMs) {
      kept += 1;
      continue;
    }
    await deps.alarmPort.schedule({
      id: item.alarmId,
      fireAtEpochMs: item.fireAtEpochMs,
      payload: {
        reminderId: item.reminderId,
        title: item.reminder.title,
        reminderType: item.reminder.reminderType,
        voiceEnabled: item.reminder.voiceEnabled && settings.voiceEnabled,
      },
    });
    scheduled += 1;
  }

  return { scheduled, cancelled, kept };
}

export async function completeReminder(
  repo: ReminderRepository,
  input: { reminderId: string; scheduledFor: number; nowMs?: number },
): Promise<ReminderEvent> {
  return repo.recordEvent({
    reminderId: input.reminderId,
    scheduledFor: input.scheduledFor,
    eventStatus: 'completed',
    completedAt: input.nowMs ?? Date.now(),
  });
}

export async function snoozeReminder(
  repo: ReminderRepository,
  alarmPort: AlarmPort,
  input: {
    reminderId: string;
    scheduledFor: number;
    snoozeMinutes?: number;
    nowMs?: number;
  },
): Promise<{ event: ReminderEvent; snoozeUntilEpochMs: number }> {
  const reminder = await repo.getById(input.reminderId);
  if (!reminder) {
    throw new ValidationError(`Reminder "${input.reminderId}" not found.`);
  }
  const nowMs = input.nowMs ?? Date.now();
  const snoozeMinutes = input.snoozeMinutes ?? 10;
  const snoozeUntilEpochMs = nowMs + snoozeMinutes * 60_000;

  const event = await repo.recordEvent({
    reminderId: input.reminderId,
    scheduledFor: input.scheduledFor,
    eventStatus: 'snoozed',
    completedAt: null,
  });

  // Deterministic snooze alarm id
  const snoozeAlarmId = Math.abs(Math.floor(snoozeUntilEpochMs / 1000)) % 0x7fffffff;
  await alarmPort.schedule({
    id: snoozeAlarmId,
    fireAtEpochMs: snoozeUntilEpochMs,
    payload: {
      reminderId: reminder.id,
      title: reminder.title,
      reminderType: reminder.reminderType,
      voiceEnabled: reminder.voiceEnabled,
    },
  });

  return { event, snoozeUntilEpochMs };
}

/**
 * Syncs auto-generated wake-to-bedtime water cycle reminders in SQLite
 * with the current profile (wakeTime, bedTime) and settings (dailyGoalMl, glassSizeMl),
 * while preserving user-created custom reminders.
 */
export async function syncAutoCycleReminders(deps: {
  reminderRepo: ReminderRepository;
  settingsRepo: SettingsRepository;
  profileRepo: ProfileRepository;
  alarmPort: AlarmPort;
  nowMs?: number;
}): Promise<Reminder[]> {
  const nowMs = deps.nowMs ?? Date.now();
  const [profile, settings, existing] = await Promise.all([
    deps.profileRepo.get(),
    deps.settingsRepo.get(),
    deps.reminderRepo.listAll(),
  ]);

  const wakeTime = profile?.wakeTime ?? '09:00';
  const bedTime = profile?.bedTime ?? '22:00';
  const dailyGoalMl = settings.dailyWaterGoalMl ?? 2500;
  const glassSizeMl = settings.glassSizeMl;

  for (const rem of existing) {
    if (rem.generatedFrom === 'auto') {
      await deps.reminderRepo.remove(rem.id);
    }
  }

  const specs = generateRoutineSchedule({
    wakeTime,
    bedTime,
    dailyGoalMl,
    glassSizeMl,
  });

  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    await deps.reminderRepo.upsert({
      id: `auto_${spec.reminderType}_${spec.scheduledTime}_${i}`,
      title: spec.title,
      reminderType: spec.reminderType,
      scheduledTime: spec.scheduledTime,
      repeatRule: 'daily',
      enabled: settings.remindersEnabled,
      voiceEnabled: settings.voiceEnabled,
      generatedFrom: 'auto',
      createdAt: nowMs,
      updatedAt: nowMs,
    });
  }

  try {
    await reconcileAlarms({
      reminderRepo: deps.reminderRepo,
      settingsRepo: deps.settingsRepo,
      profileRepo: deps.profileRepo,
      alarmPort: deps.alarmPort,
      nowMs,
    });
  } catch {
    // Native alarm bridge may be a stub in web/test environments
  }

  return deps.reminderRepo.listAll();
}

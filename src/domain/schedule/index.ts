import type { Reminder, ReminderType } from '../model';

export interface ParsedTime {
  hours: number;
  minutes: number;
}

export interface GeneratedReminderSpec {
  title: string;
  reminderType: ReminderType;
  scheduledTime: string;
  generatedFrom: 'auto';
}

export interface ScheduledAlarmInstance {
  alarmId: number;
  reminderId: string;
  fireAtEpochMs: number;
  reminder: Reminder;
}

export type LocalTimeResolver = (
  year: number,
  month: number,
  day: number,
  hours: number,
  minutes: number,
) => number;

const MINUTES_PER_DAY = 24 * 60;
const HHMM_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function parseLocalTime(hhmm: string): ParsedTime {
  const match = HHMM_REGEX.exec(hhmm.trim());
  if (!match) {
    throw new Error(`Invalid local time "${hhmm}". Expected HH:MM (24-hour).`);
  }
  return {
    hours: Number(match[1]),
    minutes: Number(match[2]),
  };
}

export function toMinutesSinceMidnight(hhmm: string): number {
  const { hours, minutes } = parseLocalTime(hhmm);
  return hours * 60 + minutes;
}

export function formatLocalTime(minutesSinceMidnight: number): string {
  const normalized =
    ((Math.round(minutesSinceMidnight) % MINUTES_PER_DAY) + MINUTES_PER_DAY) %
    MINUTES_PER_DAY;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * Returns true if `timeHHMM` falls inside the sleep window [bedTime, wakeTime).
 * Handles both standard (wake < bed) and overnight/shift (wake > bed) schedules.
 */
export function isTimeInSleepWindow(
  timeHHMM: string,
  wakeTime: string,
  bedTime: string,
): boolean {
  const t = toMinutesSinceMidnight(timeHHMM);
  const wake = toMinutesSinceMidnight(wakeTime);
  const bed = toMinutesSinceMidnight(bedTime);

  if (wake === bed) {
    return false;
  }

  if (wake < bed) {
    // Awake during [wake, bed); asleep during [bed, 24:00) U [00:00, wake)
    return t >= bed || t < wake;
  }

  // Night shift: awake during [wake, 24:00) U [00:00, bed); asleep during [bed, wake)
  return t >= bed && t < wake;
}

/**
 * Generates routine reminders (wake, hourly hydration, sleep_prep, bedtime)
 * strictly respecting the awake window and avoiding large single-sitting volumes.
 */
export function generateRoutineSchedule(input: {
  wakeTime: string;
  bedTime: string;
  dailyGoalMl: number;
  glassSizeMl: number;
}): GeneratedReminderSpec[] {
  const wakeMin = toMinutesSinceMidnight(input.wakeTime);
  const bedMin = toMinutesSinceMidnight(input.bedTime);

  // Awake duration in minutes (handles crossing midnight)
  const awakeMinutes =
    bedMin > wakeMin ? bedMin - wakeMin : MINUTES_PER_DAY - wakeMin + bedMin;

  const result: GeneratedReminderSpec[] = [
    {
      title: 'Wake up & start your day',
      reminderType: 'wake',
      scheduledTime: formatLocalTime(wakeMin),
      generatedFrom: 'auto',
    },
  ];

  // Hourly hydration slots from wake + 30m up to bed - 90m (inclusive, i.e. < bed - 30m)
  const firstOffset = 30;
  const lastOffsetExclusive = Math.max(firstOffset, awakeMinutes - 30);
  const hourlySlots: number[] = [];
  for (let offset = firstOffset; offset < lastOffsetExclusive; offset += 60) {
    hourlySlots.push(wakeMin + offset);
  }

  const targetGlasses =
    input.glassSizeMl > 0
      ? Math.max(1, Math.round(input.dailyGoalMl / input.glassSizeMl))
      : hourlySlots.length;

  const selectedSlots = selectEvenly(hourlySlots, targetGlasses);
  for (const slotMin of selectedSlots) {
    result.push({
      title: `Drink ${input.glassSizeMl} ml water`,
      reminderType: 'hydration',
      scheduledTime: formatLocalTime(slotMin),
      generatedFrom: 'auto',
    });
  }

  if (awakeMinutes >= 60) {
    result.push({
      title: 'Wind down for sleep',
      reminderType: 'sleep_prep',
      scheduledTime: formatLocalTime(wakeMin + awakeMinutes - 30),
      generatedFrom: 'auto',
    });
  }

  result.push({
    title: 'Bedtime',
    reminderType: 'bedtime',
    scheduledTime: formatLocalTime(bedMin),
    generatedFrom: 'auto',
  });

  return result;
}

function selectEvenly(slots: number[], count: number): number[] {
  if (count >= slots.length) {
    return slots;
  }
  if (count <= 0) {
    return [];
  }
  if (count === 1) {
    return [slots[0]];
  }
  const chosen: number[] = [];
  for (let i = 0; i < count; i++) {
    const index = Math.round((i * (slots.length - 1)) / (count - 1));
    chosen.push(slots[index]);
  }
  return chosen;
}

/**
 * Default local-time resolver using JS Date(y, m-1, d, h, min),
 * which preserves wall-clock time across DST transitions.
 */
export const defaultLocalTimeResolver: LocalTimeResolver = (
  year,
  month,
  day,
  hours,
  minutes,
) => new Date(year, month - 1, day, hours, minutes, 0, 0).getTime();

/**
 * Formats an epoch timestamp into 'YYYY-MM-DD' in the device's local timezone.
 */
export function formatLocalDay(epochMs: number): string {
  const d = new Date(epochMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Deterministic 31-bit positive integer request code from reminderId + fireAtEpochMs.
 */
export function deterministicRequestCode(
  reminderId: string,
  fireAtEpochMs: number,
): number {
  const key = `${reminderId}:${fireAtEpochMs}`;
  /* eslint-disable no-bitwise */
  let hash = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0) & 0x7fffffff;
  /* eslint-enable no-bitwise */
}

/**
 * Expands enabled reminders into concrete UTC epoch-ms fire times over `days` local days.
 * Uses local calendar arithmetic so wall-clock times (e.g. 09:00) stay 09:00 across DST.
 */
export function expandRemindersForHorizon(
  reminders: ReadonlyArray<Reminder>,
  nowEpochMs: number,
  days: number,
  options?: {
    wakeTime?: string;
    bedTime?: string;
    resolveLocalEpochMs?: LocalTimeResolver;
  },
): ScheduledAlarmInstance[] {
  const resolve = options?.resolveLocalEpochMs ?? defaultLocalTimeResolver;
  const baseDate = new Date(nowEpochMs);
  const startYear = baseDate.getFullYear();
  const startMonth = baseDate.getMonth() + 1;
  const startDay = baseDate.getDate();

  const instances: ScheduledAlarmInstance[] = [];

  for (let dayOffset = 0; dayOffset < days; dayOffset++) {
    const calendarDate = new Date(startYear, startMonth - 1, startDay + dayOffset);
    const y = calendarDate.getFullYear();
    const m = calendarDate.getMonth() + 1;
    const d = calendarDate.getDate();

    for (const reminder of reminders) {
      if (!reminder.enabled) {
        continue;
      }

      // Exclude hydration/custom reminders that fall inside sleep window if wake/bed provided
      if (
        options?.wakeTime &&
        options?.bedTime &&
        (reminder.reminderType === 'hydration' || reminder.reminderType === 'custom') &&
        isTimeInSleepWindow(reminder.scheduledTime, options.wakeTime, options.bedTime)
      ) {
        continue;
      }

      const { hours, minutes } = parseLocalTime(reminder.scheduledTime);
      const fireAtEpochMs = resolve(y, m, d, hours, minutes);

      if (fireAtEpochMs <= nowEpochMs) {
        continue;
      }

      instances.push({
        alarmId: deterministicRequestCode(reminder.id, fireAtEpochMs),
        reminderId: reminder.id,
        fireAtEpochMs,
        reminder,
      });
    }
  }

  return instances.sort((a, b) => a.fireAtEpochMs - b.fireAtEpochMs);
}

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
  preBedtimeGlassEnabled?: boolean;
}): GeneratedReminderSpec[] {
  const wakeMin = toMinutesSinceMidnight(input.wakeTime);
  const bedMin = toMinutesSinceMidnight(input.bedTime);

  // Awake duration in minutes (handles crossing midnight)
  const awakeMinutes =
    bedMin > wakeMin ? bedMin - wakeMin : MINUTES_PER_DAY - wakeMin + bedMin;

  const result: GeneratedReminderSpec[] = [
    {
      title: 'Wake-up alert',
      reminderType: 'wake',
      scheduledTime: formatLocalTime(wakeMin),
      generatedFrom: 'auto',
    },
  ];

  // Hourly hydration slots from wake + 30m up to bed - 30m (or bed - 60m when pre-bedtime glass is enabled)
  const firstOffset = 30;
  const reservePreBedtime = Boolean(input.preBedtimeGlassEnabled) && awakeMinutes >= 90;
  const endMargin = reservePreBedtime ? 60 : 30;
  const lastOffsetExclusive = Math.max(firstOffset, awakeMinutes - endMargin);
  const hourlySlots: number[] = [];
  for (let offset = firstOffset; offset < lastOffsetExclusive; offset += 60) {
    hourlySlots.push(wakeMin + offset);
  }

  const totalGlasses =
    input.glassSizeMl > 0
      ? Math.max(1, Math.round(input.dailyGoalMl / input.glassSizeMl))
      : hourlySlots.length;
  const daytimeGlasses = reservePreBedtime
    ? Math.max(0, totalGlasses - 1)
    : totalGlasses;

  const selectedSlots = selectEvenly(hourlySlots, daytimeGlasses);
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
      title: `Drink ${input.glassSizeMl} ml water`,
      reminderType: 'sleep_prep',
      scheduledTime: formatLocalTime(wakeMin + awakeMinutes - 30),
      generatedFrom: 'auto',
    });
  }

  result.push({
    title: 'Bedtime alert',
    reminderType: 'bedtime',
    scheduledTime: formatLocalTime(bedMin),
    generatedFrom: 'auto',
  });

  return result;
}

export type HydrationPacingStatus =
  | 'completed'
  | 'ahead'
  | 'on_track'
  | 'behind';

export interface RebalancedHydrationSchedule {
  status: HydrationPacingStatus;
  goalGlasses: number;
  consumedGlasses: number;
  remainingGlasses: number;
  expectedGlassesByNow: number;
  missedCount: number;
  /** Upcoming synced hydration times ('HH:MM') redistributed across remaining awake window. */
  syncedSlots: string[];
  nextRecommendedTime: string | null;
  /** Safe dynamically adjusted interval in seconds (clamped between 15m and 90m). */
  recommendedIntervalSeconds: number;
  /** Optional 1-glass reminder 30 min before bed. */
  preBedtimeGlassTime: string | null;
  inSleepWindow: boolean;
}

/**
 * Dynamically recalculates and synchronizes remaining hydration slots when
 * scheduled times are missed or water is logged ahead/behind schedule.
 */
export function rebalanceHydrationSchedule(input: {
  wakeTime: string;
  bedTime: string;
  dailyGoalMl: number;
  glassSizeMl: number;
  consumedMl: number;
  nowHHMM: string;
  preBedtimeGlassEnabled?: boolean;
}): RebalancedHydrationSchedule {
  const safeGlassMl = Math.max(50, input.glassSizeMl || 250);
  const goalGlasses = Math.max(1, Math.round(input.dailyGoalMl / safeGlassMl));
  const consumedGlasses = Math.max(0, Math.floor(input.consumedMl / safeGlassMl));
  const remainingGlasses = Math.max(0, goalGlasses - consumedGlasses);

  const wakeMin = toMinutesSinceMidnight(input.wakeTime);
  const bedMin = toMinutesSinceMidnight(input.bedTime);
  const nowMin = toMinutesSinceMidnight(input.nowHHMM);
  const awakeMinutes =
    bedMin > wakeMin ? bedMin - wakeMin : MINUTES_PER_DAY - wakeMin + bedMin;

  const inSleepWindow = isTimeInSleepWindow(
    input.nowHHMM,
    input.wakeTime,
    input.bedTime,
  );
  const elapsedMinutes = inSleepWindow
    ? 0
    : (nowMin - wakeMin + MINUTES_PER_DAY) % MINUTES_PER_DAY;

  const preBedtimeOffset = Math.max(0, awakeMinutes - 30);
  const preBedtimeGlassTime =
    input.preBedtimeGlassEnabled && awakeMinutes >= 60
      ? formatLocalTime(wakeMin + preBedtimeOffset)
      : null;

  const baselineSlots = generateRoutineSchedule({
    wakeTime: input.wakeTime,
    bedTime: input.bedTime,
    dailyGoalMl: input.dailyGoalMl,
    glassSizeMl: safeGlassMl,
    preBedtimeGlassEnabled: input.preBedtimeGlassEnabled,
  }).filter(
    s =>
      s.reminderType === 'hydration' ||
      (Boolean(input.preBedtimeGlassEnabled) && s.reminderType === 'sleep_prep'),
  );

  let expectedGlassesByNow = 0;
  if (inSleepWindow) {
    expectedGlassesByNow = 0;
  } else {
    for (const slot of baselineSlots) {
      const slotOffset =
        (toMinutesSinceMidnight(slot.scheduledTime) - wakeMin + MINUTES_PER_DAY) %
        MINUTES_PER_DAY;
      if (slotOffset <= elapsedMinutes) {
        expectedGlassesByNow += 1;
      }
    }
  }

  const missedCount = Math.max(0, expectedGlassesByNow - consumedGlasses);

  if (remainingGlasses === 0 || input.consumedMl >= input.dailyGoalMl) {
    return {
      status: 'completed',
      goalGlasses,
      consumedGlasses,
      remainingGlasses: 0,
      expectedGlassesByNow,
      missedCount: 0,
      syncedSlots: [],
      nextRecommendedTime: null,
      recommendedIntervalSeconds: 3600,
      preBedtimeGlassTime,
      inSleepWindow,
    };
  }

  // Remaining awake window for hydration (stop 30m before bed, or 45m if pre-bedtime glass is separate)
  const cutoffOffset = input.preBedtimeGlassEnabled
    ? Math.max(30, awakeMinutes - 35)
    : Math.max(30, awakeMinutes - 30);
  const startOffset = inSleepWindow ? 30 : Math.min(cutoffOffset, elapsedMinutes + 10);
  const remainingWindowMinutes = Math.max(15, cutoffOffset - startOffset);

  const slotsToDistribute =
    preBedtimeGlassTime && elapsedMinutes < preBedtimeOffset && remainingGlasses > 1
      ? remainingGlasses - 1
      : remainingGlasses;

  const rawIntervalMinutes =
    slotsToDistribute > 1
      ? Math.floor(remainingWindowMinutes / slotsToDistribute)
      : remainingWindowMinutes;
  // Clamp between 15 min (900s) and 90 min (5400s) for safe hydration pacing
  const safeIntervalMinutes = Math.max(15, Math.min(90, rawIntervalMinutes));
  const recommendedIntervalSeconds = safeIntervalMinutes * 60;

  const syncedSlots: string[] = [];
  for (let i = 0; i < slotsToDistribute; i++) {
    const slotOffset = startOffset + i * safeIntervalMinutes;
    if (slotOffset <= cutoffOffset) {
      syncedSlots.push(formatLocalTime(wakeMin + slotOffset));
    }
  }
  if (
    preBedtimeGlassTime &&
    elapsedMinutes < preBedtimeOffset &&
    !syncedSlots.includes(preBedtimeGlassTime)
  ) {
    syncedSlots.push(preBedtimeGlassTime);
  }

  const status: HydrationPacingStatus =
    missedCount > 0
      ? 'behind'
      : consumedGlasses > expectedGlassesByNow
      ? 'ahead'
      : 'on_track';

  return {
    status,
    goalGlasses,
    consumedGlasses,
    remainingGlasses,
    expectedGlassesByNow,
    missedCount,
    syncedSlots,
    nextRecommendedTime: syncedSlots[0] ?? null,
    recommendedIntervalSeconds,
    preBedtimeGlassTime,
    inSleepWindow,
  };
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

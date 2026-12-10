import type { Reminder } from '@domain/model';
import {
  deterministicRequestCode,
  expandRemindersForHorizon,
  formatLocalDay,
  generateRoutineSchedule,
  isTimeInSleepWindow,
} from '@domain/schedule';

describe('domain/schedule', () => {
  test('generates wake, 09:30..20:30 hydration (12), sleep_prep, and bedtime for 09:00-22:00', () => {
    const schedule = generateRoutineSchedule({
      wakeTime: '09:00',
      bedTime: '22:00',
      dailyGoalMl: 3000,
      glassSizeMl: 250,
    });

    const hydration = schedule.filter(s => s.reminderType === 'hydration');
    expect(hydration).toHaveLength(12);
    expect(hydration[0].scheduledTime).toBe('09:30');
    expect(hydration[11].scheduledTime).toBe('20:30');

    expect(schedule.find(s => s.reminderType === 'wake')?.scheduledTime).toBe('09:00');
    expect(schedule.find(s => s.reminderType === 'sleep_prep')?.scheduledTime).toBe('21:30');
    expect(schedule.find(s => s.reminderType === 'bedtime')?.scheduledTime).toBe('22:00');
  });

  test('isTimeInSleepWindow handles standard and overnight schedules', () => {
    expect(isTimeInSleepWindow('23:00', '09:00', '22:00')).toBe(true);
    expect(isTimeInSleepWindow('08:59', '09:00', '22:00')).toBe(true);
    expect(isTimeInSleepWindow('12:00', '09:00', '22:00')).toBe(false);

    // Night shift: awake 22:00 -> 07:00, asleep 07:00 -> 22:00
    expect(isTimeInSleepWindow('14:00', '22:00', '07:00')).toBe(true);
    expect(isTimeInSleepWindow('01:00', '22:00', '07:00')).toBe(false);
  });

  test('handles DST transition by preserving wall-clock local time', () => {
    const reminder: Reminder = {
      id: 'rem-wake',
      title: 'Wake',
      reminderType: 'wake',
      scheduledTime: '09:00',
      repeatRule: 'daily',
      enabled: true,
      voiceEnabled: false,
      generatedFrom: 'auto',
      createdAt: 0,
      updatedAt: 0,
    };

    // Simulate spring-forward: day 1 is UTC-5, day 2 is UTC-4
    const resolveWithSimulatedDst = (
      year: number,
      month: number,
      day: number,
      hours: number,
      minutes: number,
    ) => {
      const offsetHours = day >= 10 ? -4 : -5;
      return Date.UTC(year, month - 1, day, hours - offsetHours, minutes, 0, 0);
    };

    const now = Date.UTC(2026, 2, 9, 6, 0, 0); // 01:00 local on Mar 9
    const expanded = expandRemindersForHorizon([reminder], now, 2, {
      resolveLocalEpochMs: resolveWithSimulatedDst,
    });

    expect(expanded).toHaveLength(2);
    // Difference between 09:00 on Mar 9 (UTC-5) and 09:00 on Mar 10 (UTC-4) is 23 hours
    expect(expanded[1].fireAtEpochMs - expanded[0].fireAtEpochMs).toBe(
      23 * 3600 * 1000,
    );
  });

  test('local midnight rollover changes formatLocalDay', () => {
    const beforeMidnight = new Date(2026, 5, 15, 23, 59, 0).getTime();
    const afterMidnight = new Date(2026, 5, 16, 0, 1, 0).getTime();

    expect(formatLocalDay(beforeMidnight)).toBe('2026-06-15');
    expect(formatLocalDay(afterMidnight)).toBe('2026-06-16');
  });

  test('deterministicRequestCode is stable across calls', () => {
    const code1 = deterministicRequestCode('rem-1', 1770000000000);
    const code2 = deterministicRequestCode('rem-1', 1770000000000);
    const code3 = deterministicRequestCode('rem-2', 1770000000000);
    expect(code1).toBe(code2);
    expect(code1).not.toBe(code3);
    expect(code1).toBeGreaterThanOrEqual(0);
  });
});

import {
  generateRoutineSchedule,
  rebalanceHydrationSchedule,
} from '@domain/schedule';

describe('Hydration schedule sync & pre-bedtime glass', () => {
  it('schedules Drink ml water 30 min before bedtime without Wind down text', () => {
    const slots = generateRoutineSchedule({
      wakeTime: '09:00',
      bedTime: '22:00',
      dailyGoalMl: 2000,
      glassSizeMl: 250,
    });

    const sleepPrep = slots.find(s => s.reminderType === 'sleep_prep');
    expect(sleepPrep?.scheduledTime).toBe('21:30');
    expect(sleepPrep?.title).toBe('Drink 250 ml water');
  });

  it('rebalances remaining glasses when schedule times are missed', () => {
    const plan = rebalanceHydrationSchedule({
      wakeTime: '09:00',
      bedTime: '22:00',
      dailyGoalMl: 2000,
      glassSizeMl: 250,
      consumedMl: 250, // only 1 glass consumed by 15:00
      nowHHMM: '15:00',
      preBedtimeGlassEnabled: true,
    });

    expect(plan.status).toBe('behind');
    expect(plan.missedCount).toBeGreaterThan(0);
    expect(plan.remainingGlasses).toBe(7);
    expect(plan.syncedSlots.length).toBeGreaterThan(0);
    expect(plan.preBedtimeGlassTime).toBe('21:30');
    expect(plan.recommendedIntervalSeconds).toBeGreaterThanOrEqual(900);
    expect(plan.recommendedIntervalSeconds).toBeLessThanOrEqual(5400);
  });

  it('marks cycle completed when daily goal is reached', () => {
    const plan = rebalanceHydrationSchedule({
      wakeTime: '09:00',
      bedTime: '22:00',
      dailyGoalMl: 2000,
      glassSizeMl: 250,
      consumedMl: 2000,
      nowHHMM: '18:00',
    });

    expect(plan.status).toBe('completed');
    expect(plan.remainingGlasses).toBe(0);
    expect(plan.missedCount).toBe(0);
  });
});

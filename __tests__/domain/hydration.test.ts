import {
  computeDailyTotalMl,
  computeGlassesConsumed,
  computeGoalGlasses,
  computeProgress,
  estimateDailyGoalMl,
} from '@domain/hydration';

describe('domain/hydration', () => {
  test('estimateDailyGoalMl returns explicit estimate with safe per-hour cap', () => {
    const est = estimateDailyGoalMl({ weightKg: 70, age: 30, sex: 'male' }, 250);
    expect(est.isEstimate).toBe(true);
    expect(est.disclaimer.toLowerCase()).toContain('estimate');
    expect(est.estimatedMl).toBe(2300);
    expect(est.perHourSafeCapMl).toBeLessThanOrEqual(800);
    expect(est.glassesCount).toBe(9);
  });

  test('estimateDailyGoalMl falls back gracefully when weight is null', () => {
    const est = estimateDailyGoalMl({ weightKg: null, age: null, sex: null });
    expect(est.estimatedMl).toBe(2500);
    expect(est.isEstimate).toBe(true);
  });

  test('computeDailyTotalMl ignores soft-deleted entries', () => {
    const total = computeDailyTotalMl([
      { amountMl: 250, deletedAt: null },
      { amountMl: 500, deletedAt: 1700000000000 },
      { amountMl: 300, deletedAt: null },
    ]);
    expect(total).toBe(550);
  });

  test('glass math and progress clamping', () => {
    expect(computeGlassesConsumed(500, 250)).toBe(2);
    expect(computeGoalGlasses(3000, 250)).toBe(12);
    expect(computeProgress(1500, 3000)).toBe(0.5);
    expect(computeProgress(4000, 3000)).toBe(1);
    expect(computeProgress(0, 3000)).toBe(0);
  });
});

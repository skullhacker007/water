import type { Sex, WaterEntry } from '../model';
import { toMinutesSinceMidnight } from '../schedule';

export interface HydrationGoalEstimate {
  estimatedMl: number;
  glassesCount: number;
  glassSizeMl: number;
  isEstimate: true;
  disclaimer: string;
  perHourSafeCapMl: number;
}

const DEFAULT_GOAL_ML = 2500;
const MIN_GOAL_ML = 1500;
const MAX_GOAL_ML = 4000;
const DEFAULT_GLASS_SIZE_ML = 250;
const ML_PER_KG_BASELINE = 33;
const SAFE_PER_HOUR_CAP_ML = 800;

/**
 * Estimates a daily hydration target from profile attributes.
 * Explicitly marked as an estimate only — never medical advice.
 */
export function estimateDailyGoalMl(
  profile: {
    weightKg: number | null;
    age: number | null;
    sex: Sex | null;
  },
  glassSizeMl: number = DEFAULT_GLASS_SIZE_ML,
): HydrationGoalEstimate {
  const safeGlassSize =
    Number.isFinite(glassSizeMl) && glassSizeMl >= 50 && glassSizeMl <= 1000
      ? Math.round(glassSizeMl)
      : DEFAULT_GLASS_SIZE_ML;

  let rawMl = DEFAULT_GOAL_ML;
  if (profile.weightKg !== null && Number.isFinite(profile.weightKg) && profile.weightKg > 0) {
    rawMl = profile.weightKg * ML_PER_KG_BASELINE;
  }

  // Gentle age adjustment for older adults
  if (profile.age !== null && profile.age >= 65) {
    rawMl *= 0.95;
  }

  const clampedMl = Math.min(MAX_GOAL_ML, Math.max(MIN_GOAL_ML, rawMl));
  // Round to nearest 50 ml
  const estimatedMl = Math.round(clampedMl / 50) * 50;
  const glassesCount = computeGoalGlasses(estimatedMl, safeGlassSize);

  return {
    estimatedMl,
    glassesCount,
    glassSizeMl: safeGlassSize,
    isEstimate: true,
    disclaimer: 'Estimate only; adjust to your needs or medical guidance.',
    perHourSafeCapMl: SAFE_PER_HOUR_CAP_ML,
  };
}

export interface HydrationTargetInput {
  weightKg: number | null;
  age: number | null;
  sex: Sex | null;
  wakeTime: string;
  bedTime: string;
}

export interface HydrationTargetResult extends HydrationGoalEstimate {
  awakeHours: number;
}

/**
 * Calculates and assigns a daily hydration target using weight, age, sex,
 * and awake duration (wakeTime to bedTime).
 */
export function calculateHydrationTarget(
  input: HydrationTargetInput,
  glassSizeMl: number = DEFAULT_GLASS_SIZE_ML,
): HydrationTargetResult {
  const safeGlassSize =
    Number.isFinite(glassSizeMl) && glassSizeMl >= 50 && glassSizeMl <= 1000
      ? Math.round(glassSizeMl)
      : DEFAULT_GLASS_SIZE_ML;

  let rawMl = DEFAULT_GOAL_ML;
  if (
    input.weightKg !== null &&
    Number.isFinite(input.weightKg) &&
    input.weightKg > 0
  ) {
    rawMl = input.weightKg * ML_PER_KG_BASELINE;
  }

  // Age adjustment
  if (input.age !== null && Number.isFinite(input.age)) {
    if (input.age < 18) {
      rawMl *= 0.9;
    } else if (input.age >= 65) {
      rawMl *= 0.95;
    } else if (input.age >= 55) {
      rawMl *= 0.97;
    }
  }

  // Sex baseline adjustment
  if (input.sex === 'male') {
    rawMl += 150;
  } else if (input.sex === 'female') {
    rawMl -= 100;
  }

  // Awake duration adjustment (wakeTime -> bedTime, handles crossing midnight)
  let awakeMinutes = 13 * 60;
  try {
    const wakeMin = toMinutesSinceMidnight(input.wakeTime);
    const bedMin = toMinutesSinceMidnight(input.bedTime);
    awakeMinutes =
      bedMin > wakeMin ? bedMin - wakeMin : 24 * 60 - wakeMin + bedMin;
  } catch {
    awakeMinutes = 13 * 60;
  }

  const awakeHours = Math.round((awakeMinutes / 60) * 10) / 10;
  if (awakeHours > 14) {
    rawMl += (awakeHours - 14) * 50;
  } else if (awakeHours < 12) {
    rawMl -= (12 - awakeHours) * 50;
  }

  const clampedMl = Math.min(MAX_GOAL_ML, Math.max(MIN_GOAL_ML, rawMl));
  const estimatedMl = Math.round(clampedMl / 50) * 50;
  const glassesCount = computeGoalGlasses(estimatedMl, safeGlassSize);

  return {
    estimatedMl,
    glassesCount,
    glassSizeMl: safeGlassSize,
    isEstimate: true,
    disclaimer: 'Estimate only; adjust to your needs or medical guidance.',
    perHourSafeCapMl: SAFE_PER_HOUR_CAP_ML,
    awakeHours,
  };
}

/**
 * Sums all non-deleted water entries.
 */
export function computeDailyTotalMl(
  entries: ReadonlyArray<Pick<WaterEntry, 'amountMl' | 'deletedAt'>>,
): number {
  let total = 0;
  for (const entry of entries) {
    if (entry.deletedAt === null && Number.isFinite(entry.amountMl) && entry.amountMl > 0) {
      total += entry.amountMl;
    }
  }
  return total;
}

/**
 * Computes whole or fractional glasses consumed (rounded to 1 decimal if fractional).
 */
export function computeGlassesConsumed(totalMl: number, glassSizeMl: number): number {
  if (!Number.isFinite(totalMl) || totalMl <= 0 || !Number.isFinite(glassSizeMl) || glassSizeMl <= 0) {
    return 0;
  }
  return Math.round((totalMl / glassSizeMl) * 10) / 10;
}

/**
 * Computes target number of glasses for a daily goal.
 */
export function computeGoalGlasses(goalMl: number, glassSizeMl: number): number {
  if (!Number.isFinite(goalMl) || goalMl <= 0 || !Number.isFinite(glassSizeMl) || glassSizeMl <= 0) {
    return 0;
  }
  return Math.max(1, Math.round(goalMl / glassSizeMl));
}

/**
 * Computes progress ratio clamped between 0 and 1.
 */
export function computeProgress(totalMl: number, goalMl: number): number {
  if (!Number.isFinite(totalMl) || totalMl <= 0 || !Number.isFinite(goalMl) || goalMl <= 0) {
    return 0;
  }
  return Math.min(1, Math.max(0, totalMl / goalMl));
}

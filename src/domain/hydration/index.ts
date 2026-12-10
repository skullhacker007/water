import type { Sex, WaterEntry } from '../model';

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

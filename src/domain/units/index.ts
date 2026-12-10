export interface FeetInches {
  feet: number;
  inches: number;
}

const CM_PER_INCH = 2.54;
const INCHES_PER_FOOT = 12;
const LBS_PER_KG = 2.20462262185;
const ML_PER_FL_OZ = 29.5735295625;

function assertFiniteNonNegative(value: number, label: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${label} must be a finite non-negative number.`);
  }
}

/**
 * Converts centimeters to feet and inches (rounded to nearest integer inch).
 */
export function cmToFeetInches(cm: number): FeetInches {
  assertFiniteNonNegative(cm, 'cm');
  const totalInches = Math.round(cm / CM_PER_INCH);
  const feet = Math.floor(totalInches / INCHES_PER_FOOT);
  const inches = totalInches % INCHES_PER_FOOT;
  return { feet, inches };
}

/**
 * Converts feet and inches to centimeters (rounded to 1 decimal place).
 */
export function feetInchesToCm(feet: number, inches: number): number {
  assertFiniteNonNegative(feet, 'feet');
  assertFiniteNonNegative(inches, 'inches');
  const totalInches = feet * INCHES_PER_FOOT + inches;
  return Math.round(totalInches * CM_PER_INCH * 10) / 10;
}

/**
 * Converts kilograms to pounds (rounded to 1 decimal place).
 */
export function kgToLbs(kg: number): number {
  assertFiniteNonNegative(kg, 'kg');
  return Math.round(kg * LBS_PER_KG * 10) / 10;
}

/**
 * Converts pounds to kilograms (rounded to 1 decimal place).
 */
export function lbsToKg(lbs: number): number {
  assertFiniteNonNegative(lbs, 'lbs');
  return Math.round((lbs / LBS_PER_KG) * 10) / 10;
}

/**
 * Converts milliliters to US fluid ounces (rounded to 1 decimal place).
 */
export function mlToOz(ml: number): number {
  assertFiniteNonNegative(ml, 'ml');
  return Math.round((ml / ML_PER_FL_OZ) * 10) / 10;
}

/**
 * Converts US fluid ounces to milliliters (rounded to nearest integer ml).
 */
export function ozToMl(oz: number): number {
  assertFiniteNonNegative(oz, 'oz');
  return Math.round(oz * ML_PER_FL_OZ);
}

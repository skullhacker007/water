import {
  cmToFeetInches,
  feetInchesToCm,
  kgToLbs,
  lbsToKg,
  mlToOz,
  ozToMl,
} from '@domain/units';

describe('domain/units', () => {
  test('cm <-> ft/in round-trip within rounding tolerance', () => {
    const { feet, inches } = cmToFeetInches(175);
    expect(feet).toBe(5);
    expect(inches).toBe(9);

    const cm = feetInchesToCm(feet, inches);
    expect(cm).toBeCloseTo(175.3, 1);
    expect(cmToFeetInches(cm)).toEqual({ feet: 5, inches: 9 });
  });

  test('kg <-> lbs round-trip', () => {
    const lbs = kgToLbs(70);
    expect(lbs).toBeCloseTo(154.3, 1);
    expect(lbsToKg(lbs)).toBeCloseTo(70, 0);
  });

  test('ml <-> oz round-trip', () => {
    const oz = mlToOz(250);
    expect(oz).toBeCloseTo(8.5, 1);
    expect(ozToMl(oz)).toBeCloseTo(251, -1);
  });

  test('rejects negative or non-finite inputs', () => {
    expect(() => cmToFeetInches(-1)).toThrow(RangeError);
    expect(() => feetInchesToCm(Number.NaN, 0)).toThrow(RangeError);
    expect(() => kgToLbs(-5)).toThrow(RangeError);
  });
});

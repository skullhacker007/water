import type { SettingsRepository } from '@database/repositories';
import type { AppSettings } from '@domain/model';
import { ValidationError } from '@types';

export type SaveSettingsInput = Omit<AppSettings, 'id' | 'updatedAt'>;

export async function saveSettings(
  repo: SettingsRepository,
  input: SaveSettingsInput,
  nowMs: number = Date.now(),
): Promise<AppSettings> {
  if (
    !Number.isInteger(input.glassSizeMl) ||
    input.glassSizeMl < 50 ||
    input.glassSizeMl > 1000
  ) {
    throw new ValidationError('Glass size must be between 50 ml and 1000 ml.');
  }
  if (
    input.dailyWaterGoalMl !== null &&
    (!Number.isFinite(input.dailyWaterGoalMl) || input.dailyWaterGoalMl <= 0)
  ) {
    throw new ValidationError('Daily water goal must be greater than 0 ml.');
  }

  return repo.save({
    ...input,
    updatedAt: nowMs,
  });
}

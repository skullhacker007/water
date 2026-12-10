import type { ProfileRepository } from '@database/repositories';
import type { LanguagePreference, Sex, UserProfile } from '@domain/model';
import { parseLocalTime } from '@domain/schedule';
import { ValidationError } from '@types';

export interface SaveProfileInput {
  age: number | null;
  sex: Sex | null;
  heightCm: number | null;
  weightKg: number | null;
  wakeTime: string;
  bedTime: string;
  preferredLanguage: LanguagePreference;
}

export async function saveProfile(
  repo: ProfileRepository,
  input: SaveProfileInput,
  nowMs: number = Date.now(),
): Promise<UserProfile> {
  if (input.age !== null && (!Number.isInteger(input.age) || input.age < 5 || input.age > 120)) {
    throw new ValidationError('Age must be an integer between 5 and 120.');
  }
  if (input.weightKg !== null && (!Number.isFinite(input.weightKg) || input.weightKg <= 0)) {
    throw new ValidationError('Weight must be greater than 0 kg.');
  }
  if (input.heightCm !== null && (!Number.isFinite(input.heightCm) || input.heightCm <= 0)) {
    throw new ValidationError('Height must be greater than 0 cm.');
  }
  parseLocalTime(input.wakeTime);
  parseLocalTime(input.bedTime);

  const existing = await repo.get();
  return repo.save({
    ...input,
    createdAt: existing?.createdAt ?? nowMs,
    updatedAt: nowMs,
  });
}

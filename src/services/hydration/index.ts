import type { WaterRepository } from '@database/repositories';
import { computeDailyTotalMl } from '@domain/hydration';
import type { WaterEntry } from '@domain/model';
import { formatLocalDay } from '@domain/schedule';
import { ValidationError } from '@types';

export interface DailyHydrationSummary {
  localDay: string;
  totalMl: number;
  entries: WaterEntry[];
}

export async function dailyTotal(
  repo: WaterRepository,
  options?: { nowMs?: number; localDay?: string },
): Promise<DailyHydrationSummary> {
  const localDay = options?.localDay ?? formatLocalDay(options?.nowMs ?? Date.now());
  const entries = await repo.listByLocalDay(localDay);
  const totalMl = computeDailyTotalMl(entries);
  return { localDay, totalMl, entries };
}

export async function logWater(
  repo: WaterRepository,
  input: { amountMl: number; nowMs?: number },
): Promise<DailyHydrationSummary & { added: WaterEntry }> {
  if (!Number.isFinite(input.amountMl) || input.amountMl <= 0) {
    throw new ValidationError('Water amount must be greater than 0 ml.');
  }
  if (input.amountMl > 2000) {
    throw new ValidationError('Single water entry cannot exceed 2000 ml.');
  }

  const nowMs = input.nowMs ?? Date.now();
  const localDay = formatLocalDay(nowMs);
  const added = await repo.insert({
    amountMl: Math.round(input.amountMl),
    recordedAt: nowMs,
    localDay,
  });
  const summary = await dailyTotal(repo, { localDay });
  return { ...summary, added };
}

export async function undoLast(
  repo: WaterRepository,
  options?: { nowMs?: number },
): Promise<DailyHydrationSummary & { undone: WaterEntry | null }> {
  const nowMs = options?.nowMs ?? Date.now();
  const localDay = formatLocalDay(nowMs);
  const undone = await repo.softDeleteLast(localDay, nowMs);
  const summary = await dailyTotal(repo, { localDay });
  return { ...summary, undone };
}

import { useCallback, useEffect, useState } from 'react';
import { useContainer } from '@app/container';
import type { WaterEntry } from '@domain/model';
import { useAppStore } from '@store';

function toDayKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(
    day,
  ).padStart(2, '0')}`;
}

export function useMonthlyWaterHistory(year: number, monthIndex: number) {
  const { waterRepo } = useContainer();
  const todayTotalMl = useAppStore(s => s.todayTotalMl);
  const [entriesByDay, setEntriesByDay] = useState<Record<string, WaterEntry[]>>(
    {},
  );
  const [totalsByDay, setTotalsByDay] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  const refreshMonth = useCallback(async () => {
    setLoading(true);
    try {
      const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
      const keys = Array.from({ length: daysInMonth }, (_, i) =>
        toDayKey(year, monthIndex, i + 1),
      );
      const results = await Promise.all(
        keys.map(async key => {
          const list = await waterRepo.listByLocalDay(key);
          return [key, list] as const;
        }),
      );

      const nextEntries: Record<string, WaterEntry[]> = {};
      const nextTotals: Record<string, number> = {};
      for (const [key, list] of results) {
        nextEntries[key] = list;
        nextTotals[key] = list.reduce((sum, e) => sum + e.amountMl, 0);
      }
      setEntriesByDay(nextEntries);
      setTotalsByDay(nextTotals);
    } finally {
      setLoading(false);
    }
  }, [monthIndex, waterRepo, year]);

  useEffect(() => {
    refreshMonth();
  }, [refreshMonth, todayTotalMl]);

  return { entriesByDay, totalsByDay, loading, refreshMonth };
}

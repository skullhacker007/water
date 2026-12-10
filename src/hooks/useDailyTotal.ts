import { useCallback } from 'react';
import { useContainer } from '@app/container';
import { dailyTotal, logWater, undoLast } from '@services/hydration';
import { useAppStore } from '@store';

export function useDailyTotal() {
  const { waterRepo } = useContainer();
  const todayTotalMl = useAppStore(s => s.todayTotalMl);
  const todayEntries = useAppStore(s => s.todayEntries);
  const settings = useAppStore(s => s.settings);
  const setHydrationDay = useAppStore(s => s.setHydrationDay);
  const syncHydrationSchedule = useAppStore(s => s.syncHydrationSchedule);
  const setError = useAppStore(s => s.setError);
  const showToast = useAppStore(s => s.showToast);

  const refresh = useCallback(async () => {
    try {
      const summary = await dailyTotal(waterRepo);
      setHydrationDay(summary.totalMl, summary.entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load water total.');
    }
  }, [waterRepo, setHydrationDay, setError]);

  const addWater = useCallback(
    async (amountMl?: number) => {
      try {
        const amount = amountMl ?? settings.glassSizeMl;
        const result = await logWater(waterRepo, { amountMl: amount });
        setHydrationDay(result.totalMl, result.entries);
        syncHydrationSchedule();
        showToast(`Logged ${amount} ml`, 'success');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to log water.';
        setError(msg);
        showToast(msg, 'error');
      }
    },
    [
      waterRepo,
      settings.glassSizeMl,
      setHydrationDay,
      syncHydrationSchedule,
      setError,
      showToast,
    ],
  );

  const undo = useCallback(async () => {
    try {
      const result = await undoLast(waterRepo);
      setHydrationDay(result.totalMl, result.entries);
      syncHydrationSchedule();
      if (result.undone) {
        showToast(`Undid ${result.undone.amountMl} ml`, 'info');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to undo entry.';
      setError(msg);
      showToast(msg, 'error');
    }
  }, [
    waterRepo,
    setHydrationDay,
    syncHydrationSchedule,
    setError,
    showToast,
  ]);

  return {
    todayTotalMl,
    todayEntries,
    glassSizeMl: settings.glassSizeMl,
    dailyGoalMl: settings.dailyWaterGoalMl ?? 2500,
    refresh,
    addWater,
    undo,
  };
}

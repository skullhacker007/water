import { useCallback } from 'react';
import {
  startAlarmSound,
  stopAlarmSound,
} from '@platform/alarms/alarmSound';

export function useAlarmSound() {
  const start = useCallback(
    (opts: { soundEnabled: boolean; vibrationEnabled: boolean }) => {
      startAlarmSound(opts);
    },
    [],
  );

  const stop = useCallback(() => {
    stopAlarmSound();
  }, []);

  return { startAlarmSound: start, stopAlarmSound: stop };
}

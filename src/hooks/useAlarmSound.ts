import { useCallback } from 'react';
import {
  startAlarmSound,
  startWaterFlowSound,
  stopAlarmSound,
  stopWaterFlowSound,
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

  const startFlow = useCallback(() => {
    startWaterFlowSound();
  }, []);

  const stopFlow = useCallback(() => {
    stopWaterFlowSound();
  }, []);

  return {
    startAlarmSound: start,
    stopAlarmSound: stop,
    startWaterFlowSound: startFlow,
    stopWaterFlowSound: stopFlow,
  };
}

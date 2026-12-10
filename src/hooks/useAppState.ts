import { useEffect, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

export function useAppState(onChange?: (status: AppStateStatus) => void): AppStateStatus {
  const [status, setStatus] = useState<AppStateStatus>(
    (AppState.currentState as AppStateStatus | undefined) ?? 'active',
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', nextStatus => {
      setStatus(nextStatus);
      onChange?.(nextStatus);
    });
    return () => {
      sub.remove();
    };
  }, [onChange]);

  return status;
}

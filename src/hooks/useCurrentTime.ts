import { useEffect, useState } from 'react';

export interface CurrentTimeInfo {
  now: Date;
  timeLabel: string;
  dateLabel: string;
}

function formatCurrentTime(date: Date): CurrentTimeInfo {
  return {
    now: date,
    timeLabel: date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    }),
    dateLabel: date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }),
  };
}

/**
 * Live-updating current time (12-hour AM/PM) and date hook (ticks every 1 second).
 */
export function useCurrentTime(): CurrentTimeInfo {
  const [info, setInfo] = useState<CurrentTimeInfo>(() =>
    formatCurrentTime(new Date()),
  );

  useEffect(() => {
    const id = setInterval(() => {
      setInfo(formatCurrentTime(new Date()));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return info;
}

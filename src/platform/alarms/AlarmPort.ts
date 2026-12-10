import type { ReminderType } from '@domain/model';

export interface ReminderPayload {
  reminderId: string;
  title: string;
  reminderType: ReminderType;
  voiceEnabled: boolean;
}

export interface ScheduleAlarmRequest {
  id: number;
  fireAtEpochMs: number;
  payload: ReminderPayload;
}

export interface RegisteredAlarm {
  id: number;
  fireAtEpochMs: number;
}

export interface AlarmPort {
  schedule(req: ScheduleAlarmRequest): Promise<void>;
  cancel(id: number): Promise<void>;
  cancelAll(): Promise<void>;
  listRegistered(): Promise<RegisteredAlarm[]>;
  canScheduleExact(): Promise<boolean>;
  openExactAlarmSettings(): Promise<void>;
}

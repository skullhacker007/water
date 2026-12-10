import type { AlarmPort, RegisteredAlarm, ScheduleAlarmRequest } from './AlarmPort';

export class WebAlarmStub implements AlarmPort {
  async schedule(_req: ScheduleAlarmRequest): Promise<void> {
    throw new Error('Alarms are not available in preview.');
  }

  async cancel(_id: number): Promise<void> {
    // No-op in preview
  }

  async cancelAll(): Promise<void> {
    // No-op in preview
  }

  async listRegistered(): Promise<RegisteredAlarm[]> {
    return [];
  }

  async canScheduleExact(): Promise<boolean> {
    return false;
  }

  async openExactAlarmSettings(): Promise<void> {
    // No-op in preview
  }
}

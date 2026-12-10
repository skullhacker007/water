import { NativeModules } from 'react-native';
import type { AlarmPort, RegisteredAlarm, ScheduleAlarmRequest } from './AlarmPort';

interface WaterAlarmNativeModule {
  schedule?(id: number, fireAtEpochMs: number, payloadJson: string): Promise<string>;
  cancel?(id: number): Promise<string>;
  cancelAll?(): Promise<string>;
  listRegistered?(): Promise<RegisteredAlarm[]>;
  canScheduleExact?(): Promise<boolean>;
  openExactAlarmSettings?(): Promise<void>;
}

/**
 * TODO: Wire to Kotlin WaterAlarmModule once native AlarmManager bridge is implemented.
 */
export class NativeAlarmAdapter implements AlarmPort {
  private get native(): WaterAlarmNativeModule | undefined {
    return NativeModules.WaterAlarmModule as WaterAlarmNativeModule | undefined;
  }

  async schedule(_req: ScheduleAlarmRequest): Promise<void> {
    // TODO: call this.native?.schedule(...) once implemented in Kotlin
    throw new Error('NativeAlarmAdapter.schedule: not implemented');
  }

  async cancel(_id: number): Promise<void> {
    // TODO: call this.native?.cancel(...)
    throw new Error('NativeAlarmAdapter.cancel: not implemented');
  }

  async cancelAll(): Promise<void> {
    // TODO: call this.native?.cancelAll()
    throw new Error('NativeAlarmAdapter.cancelAll: not implemented');
  }

  async listRegistered(): Promise<RegisteredAlarm[]> {
    // TODO: query native AlarmStore
    return [];
  }

  async canScheduleExact(): Promise<boolean> {
    if (this.native?.canScheduleExact) {
      return this.native.canScheduleExact();
    }
    return false;
  }

  async openExactAlarmSettings(): Promise<void> {
    // TODO: open Android ACTION_REQUEST_SCHEDULE_EXACT_ALARM
    throw new Error('NativeAlarmAdapter.openExactAlarmSettings: not implemented');
  }
}

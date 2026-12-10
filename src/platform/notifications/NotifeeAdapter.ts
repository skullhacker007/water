import type { LocalNotification, NotificationPort } from './NotificationPort';

/**
 * TODO: Integrate @notifee/react-native for foreground/local notification display.
 */
export class NotifeeAdapter implements NotificationPort {
  async display(_notification: LocalNotification): Promise<void> {
    throw new Error('NotifeeAdapter.display: not implemented');
  }

  async cancel(_id: string): Promise<void> {
    throw new Error('NotifeeAdapter.cancel: not implemented');
  }

  async hasPermission(): Promise<boolean> {
    return false;
  }

  async requestPermission(): Promise<boolean> {
    return false;
  }
}

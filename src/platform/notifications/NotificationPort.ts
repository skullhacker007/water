export interface LocalNotification {
  id: string;
  title: string;
  body: string;
  channelId?: string;
}

export interface NotificationPort {
  display(notification: LocalNotification): Promise<void>;
  cancel(id: string): Promise<void>;
  hasPermission(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
}

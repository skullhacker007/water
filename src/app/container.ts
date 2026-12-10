import React, { createContext, useContext } from 'react';
import { Platform } from 'react-native';
import {
  InMemorySqliteClient,
  SqliteProfileRepo,
  SqliteReminderRepo,
  SqliteSettingsRepo,
  SqliteWaterRepo,
  configureSqliteConnection,
  runMigrations,
  type ProfileRepository,
  type ReminderRepository,
  type SettingsRepository,
  type SqliteClient,
  type WaterRepository,
} from '@database';
import {
  AndroidTtsAdapter,
  GeminiAdapter,
  GoogleSignInAdapter,
  NativeAlarmAdapter,
  NoopAiProvider,
  NoopIdentity,
  NotifeeAdapter,
  WebAlarmStub,
  WebSpeechStub,
  type AiProvider,
  type AlarmPort,
  type IdentityPort,
  type NotificationPort,
  type SpeechPort,
} from '@platform';

export interface FeatureFlags {
  aiEnabled?: boolean;
  googleSignInEnabled?: boolean;
}

export interface AppContainer {
  db: SqliteClient;
  profileRepo: ProfileRepository;
  settingsRepo: SettingsRepository;
  waterRepo: WaterRepository;
  reminderRepo: ReminderRepository;
  alarmPort: AlarmPort;
  notificationPort: NotificationPort;
  speechPort: SpeechPort;
  aiProvider: AiProvider;
  identityPort: IdentityPort;
  init(): Promise<void>;
}

export function createContainer(options?: {
  platformOs?: string;
  flags?: FeatureFlags;
  db?: SqliteClient;
}): AppContainer {
  const os = options?.platformOs ?? Platform.OS;
  const flags = options?.flags ?? {};
  // TODO(ADR-003): Swap InMemorySqliteClient with NativeSqliteClient on Android once driver is chosen.
  const db = options?.db ?? new InMemorySqliteClient();

  const isAndroid = os === 'android';

  const alarmPort: AlarmPort = isAndroid
    ? new NativeAlarmAdapter()
    : new WebAlarmStub();

  const notificationPort: NotificationPort = new NotifeeAdapter();

  const speechPort: SpeechPort = isAndroid
    ? new AndroidTtsAdapter()
    : new WebSpeechStub();

  const aiProvider: AiProvider = flags.aiEnabled
    ? new GeminiAdapter()
    : new NoopAiProvider();

  const identityPort: IdentityPort = flags.googleSignInEnabled
    ? new GoogleSignInAdapter()
    : new NoopIdentity();

  return {
    db,
    profileRepo: new SqliteProfileRepo(db),
    settingsRepo: new SqliteSettingsRepo(db),
    waterRepo: new SqliteWaterRepo(db),
    reminderRepo: new SqliteReminderRepo(db),
    alarmPort,
    notificationPort,
    speechPort,
    aiProvider,
    identityPort,
    async init() {
      await configureSqliteConnection(db);
      await runMigrations(db);
    },
  };
}

const ContainerContext = createContext<AppContainer | null>(null);

export const ContainerProvider: React.FC<{
  container: AppContainer;
  children: React.ReactNode;
}> = ({ container, children }) =>
  React.createElement(ContainerContext.Provider, { value: container }, children);

export function useContainer(): AppContainer {
  const ctx = useContext(ContainerContext);
  if (!ctx) {
    throw new Error('useContainer must be used inside ContainerProvider.');
  }
  return ctx;
}

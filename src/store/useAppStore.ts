import { create } from 'zustand';
import type { AppSettings, Reminder, UserProfile, WaterEntry } from '@domain/model';
import { formatLocalDay, rebalanceHydrationSchedule } from '@domain/schedule';
import type { IdentityUser } from '@platform/identity';

function getCurrentHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`;
}

export interface ToastMessage {
  id: number;
  message: string;
  variant: 'info' | 'success' | 'error';
}

export interface AppState {
  // Hydration session state
  todayTotalMl: number;
  todayEntries: WaterEntry[];
  // Profile & settings view state
  profile: UserProfile | null;
  settings: AppSettings;
  hasCompletedOnboarding: boolean;
  // Reminders view state
  reminders: Reminder[];
  // Interval & wake/bedtime alert state
  intervalAlarmEnabled: boolean;
  intervalSeconds: number;
  nextAlarmAt: number | null;
  alarmRinging: boolean;
  activeAlarmKind: 'hydration' | 'wake' | 'bedtime';
  wakeAlarmEnabled: boolean;
  bedtimeAlarmEnabled: boolean;
  preBedtimeGlassEnabled: boolean;
  // Cycle completion celebration state
  celebrationVisible: boolean;
  lastCelebratedDay: string | null;
  // Auth session state
  authUser: IdentityUser | null;
  authLoading: boolean;
  authPromptDismissed: boolean;
  // UI feedback state
  isLoading: boolean;
  error: string | null;
  toast: ToastMessage | null;

  // Actions (pure state updates; no persistence)
  setHydrationDay: (totalMl: number, entries: WaterEntry[]) => void;
  setProfile: (profile: UserProfile | null) => void;
  setSettings: (settings: AppSettings) => void;
  setHasCompletedOnboarding: (done: boolean) => void;
  setReminders: (reminders: Reminder[]) => void;
  startIntervalAlarm: (seconds?: number) => void;
  stopIntervalAlarm: () => void;
  triggerAlarmNow: (kind?: 'hydration' | 'wake' | 'bedtime') => void;
  dismissAlarm: (reschedule?: boolean) => void;
  setWakeAlarmEnabled: (enabled: boolean) => void;
  setBedtimeAlarmEnabled: (enabled: boolean) => void;
  setPreBedtimeGlassEnabled: (enabled: boolean) => void;
  syncHydrationSchedule: (nowHHMM?: string) => void;
  openCelebration: () => void;
  dismissCelebration: () => void;
  setAuthUser: (user: IdentityUser | null) => void;
  setAuthLoading: (loading: boolean) => void;
  setAuthPromptDismissed: (dismissed: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  showToast: (message: string, variant?: ToastMessage['variant']) => void;
  clearToast: () => void;
  resetSession: () => void;
}

const INITIAL_SETTINGS: AppSettings = {
  id: 1,
  glassSizeMl: 250,
  dailyWaterGoalMl: 2500,
  goalIsManual: false,
  voiceEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
  remindersEnabled: true,
  aiProvider: null,
  updatedAt: 0,
};

export const useAppStore = create<AppState>(set => ({
  todayTotalMl: 0,
  todayEntries: [],
  profile: null,
  settings: INITIAL_SETTINGS,
  hasCompletedOnboarding: false,
  reminders: [],
  intervalAlarmEnabled: false,
  intervalSeconds: 1800,
  nextAlarmAt: null,
  alarmRinging: false,
  activeAlarmKind: 'hydration',
  wakeAlarmEnabled: true,
  bedtimeAlarmEnabled: true,
  preBedtimeGlassEnabled: false,
  celebrationVisible: false,
  lastCelebratedDay: null,
  authUser: null,
  authLoading: false,
  authPromptDismissed: false,
  isLoading: false,
  error: null,
  toast: null,

  setHydrationDay: (todayTotalMl, todayEntries) =>
    set(state => {
      const dailyGoal = state.settings.dailyWaterGoalMl ?? 2500;
      const todayKey = formatLocalDay(Date.now());
      const reachedGoal = dailyGoal > 0 && todayTotalMl >= dailyGoal;
      const shouldCelebrate =
        reachedGoal &&
        state.todayTotalMl < dailyGoal &&
        state.lastCelebratedDay !== todayKey;

      return {
        todayTotalMl,
        todayEntries,
        celebrationVisible: shouldCelebrate ? true : state.celebrationVisible,
        lastCelebratedDay: reachedGoal
          ? shouldCelebrate
            ? todayKey
            : state.lastCelebratedDay
          : state.lastCelebratedDay === todayKey
          ? null
          : state.lastCelebratedDay,
      };
    }),
  setProfile: profile => set({ profile }),
  setSettings: settings => set({ settings }),
  setHasCompletedOnboarding: hasCompletedOnboarding =>
    set({ hasCompletedOnboarding }),
  setReminders: reminders => set({ reminders }),
  startIntervalAlarm: seconds =>
    set(state => {
      const sec = seconds ?? state.intervalSeconds;
      return {
        intervalAlarmEnabled: true,
        intervalSeconds: sec,
        nextAlarmAt: Date.now() + sec * 1000,
        alarmRinging: false,
      };
    }),
  stopIntervalAlarm: () =>
    set({
      intervalAlarmEnabled: false,
      nextAlarmAt: null,
      alarmRinging: false,
    }),
  triggerAlarmNow: (kind = 'hydration') =>
    set({ alarmRinging: true, activeAlarmKind: kind }),
  dismissAlarm: (reschedule = true) =>
    set(state => ({
      alarmRinging: false,
      nextAlarmAt:
        reschedule && state.intervalAlarmEnabled
          ? Date.now() + state.intervalSeconds * 1000
          : state.nextAlarmAt,
    })),
  setWakeAlarmEnabled: wakeAlarmEnabled => set({ wakeAlarmEnabled }),
  setBedtimeAlarmEnabled: bedtimeAlarmEnabled => set({ bedtimeAlarmEnabled }),
  setPreBedtimeGlassEnabled: preBedtimeGlassEnabled =>
    set({ preBedtimeGlassEnabled }),
  syncHydrationSchedule: nowHHMM =>
    set(state => {
      const wakeTime = state.profile?.wakeTime ?? '09:00';
      const bedTime = state.profile?.bedTime ?? '22:00';
      const dailyGoalMl = state.settings.dailyWaterGoalMl ?? 2500;
      const glassSizeMl = state.settings.glassSizeMl || 250;
      const rebalanced = rebalanceHydrationSchedule({
        wakeTime,
        bedTime,
        dailyGoalMl,
        glassSizeMl,
        consumedMl: state.todayTotalMl,
        nowHHMM: nowHHMM ?? getCurrentHHMM(),
        preBedtimeGlassEnabled: state.preBedtimeGlassEnabled,
      });
      const nextSec = rebalanced.recommendedIntervalSeconds;
      return {
        intervalSeconds: nextSec,
        nextAlarmAt:
          state.intervalAlarmEnabled && !rebalanced.inSleepWindow
            ? Date.now() + nextSec * 1000
            : state.nextAlarmAt,
      };
    }),
  openCelebration: () => set({ celebrationVisible: true }),
  dismissCelebration: () => set({ celebrationVisible: false }),
  setAuthUser: authUser => set({ authUser }),
  setAuthLoading: authLoading => set({ authLoading }),
  setAuthPromptDismissed: authPromptDismissed => set({ authPromptDismissed }),
  setLoading: isLoading => set({ isLoading }),
  setError: error => set({ error }),
  showToast: (message, variant = 'info') =>
    set({ toast: { id: Date.now(), message, variant } }),
  clearToast: () => set({ toast: null }),
  resetSession: () =>
    set({
      todayTotalMl: 0,
      todayEntries: [],
      profile: null,
      settings: INITIAL_SETTINGS,
      hasCompletedOnboarding: false,
      reminders: [],
      intervalAlarmEnabled: false,
      intervalSeconds: 1800,
      nextAlarmAt: null,
      alarmRinging: false,
      activeAlarmKind: 'hydration',
      wakeAlarmEnabled: true,
      bedtimeAlarmEnabled: true,
      preBedtimeGlassEnabled: false,
      celebrationVisible: false,
      lastCelebratedDay: null,
      authUser: null,
      authPromptDismissed: false,
      error: null,
      toast: null,
    }),
}));

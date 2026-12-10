import { create } from 'zustand';
import type { AppSettings, Reminder, UserProfile, WaterEntry } from '@domain/model';
import type { IdentityUser } from '@platform/identity';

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
  // Interval water alarm state
  intervalAlarmEnabled: boolean;
  intervalSeconds: number;
  nextAlarmAt: number | null;
  alarmRinging: boolean;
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
  triggerAlarmNow: () => void;
  dismissAlarm: (reschedule?: boolean) => void;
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
  voiceEnabled: false,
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
  authUser: null,
  authLoading: false,
  authPromptDismissed: false,
  isLoading: false,
  error: null,
  toast: null,

  setHydrationDay: (todayTotalMl, todayEntries) =>
    set({ todayTotalMl, todayEntries }),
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
  triggerAlarmNow: () => set({ alarmRinging: true }),
  dismissAlarm: (reschedule = true) =>
    set(state => ({
      alarmRinging: false,
      nextAlarmAt:
        reschedule && state.intervalAlarmEnabled
          ? Date.now() + state.intervalSeconds * 1000
          : null,
    })),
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
      authUser: null,
      authPromptDismissed: false,
      error: null,
      toast: null,
    }),
}));

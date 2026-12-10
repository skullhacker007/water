export const ROUTES = {
  ONBOARDING: 'Onboarding',
  SIGN_IN: 'SignIn',
  MAIN_TABS: 'MainTabs',
  DASHBOARD: 'Dashboard',
  WATER_TRACKER: 'WaterTracker',
  ROUTINE: 'Routine',
  SETTINGS: 'Settings',
  NOT_FOUND: 'NotFound',
} as const;

export type MainTabParamList = {
  Dashboard: undefined;
  WaterTracker: undefined;
  Routine: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  OnboardingStack: undefined;
  MainTabs: undefined;
  AuthStack: undefined;
  NotFound: undefined;
};

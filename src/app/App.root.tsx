import React, { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@auth';
import { ErrorView, ScreenContainer } from '@components';
import { RootNavigator } from '@navigation';
import { SplashScreen } from '@screens/Splash';
import { useAppStore } from '@store';
import { ThemeProvider } from '@ui/theme';
import { ContainerProvider, createContainer, type AppContainer } from './container';

export interface AppRootProps {
  container?: AppContainer;
  splashDurationMs?: number;
}

export const AppRoot: React.FC<AppRootProps> = ({
  container: injected,
  splashDurationMs = 3000,
}) => {
  const container = useMemo(() => injected ?? createContainer(), [injected]);
  const [ready, setReady] = useState(false);
  const [splashDone, setSplashDone] = useState(splashDurationMs <= 0);
  const [initError, setInitError] = useState<string | null>(null);
  const setHasCompletedOnboarding = useAppStore(
    s => s.setHasCompletedOnboarding,
  );
  const setProfile = useAppStore(s => s.setProfile);
  const setSettings = useAppStore(s => s.setSettings);
  const startIntervalAlarm = useAppStore(s => s.startIntervalAlarm);

  useEffect(() => {
    if (splashDurationMs <= 0) {
      return;
    }
    const timer = setTimeout(() => {
      setSplashDone(true);
    }, splashDurationMs);
    return () => clearTimeout(timer);
  }, [splashDurationMs]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await container.init();
        const [profile, settings] = await Promise.all([
          container.profileRepo.get(),
          container.settingsRepo.get(),
        ]);
        if (mounted) {
          setProfile(profile);
          setHasCompletedOnboarding(profile !== null);
          setSettings(settings);
          if (profile !== null) {
            startIntervalAlarm(1800);
          }
          setReady(true);
        }
      } catch (err) {
        if (mounted) {
          setInitError(
            err instanceof Error
              ? err.message
              : 'Failed to initialize local database.',
          );
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, [container, setHasCompletedOnboarding, setProfile, setSettings, startIntervalAlarm]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StatusBar barStyle="dark-content" />
        <ContainerProvider container={container}>
          <AuthProvider>
            {initError ? (
              <ScreenContainer scrollable={false}>
                <ErrorView title="Startup Error" message={initError} />
              </ScreenContainer>
            ) : !ready || !splashDone ? (
              <SplashScreen />
            ) : (
              <RootNavigator />
            )}
          </AuthProvider>
        </ContainerProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
};

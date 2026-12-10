import React, { useEffect, useMemo, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@auth';
import { ErrorView, LoadingState, ScreenContainer } from '@components';
import { RootNavigator } from '@navigation';
import { useAppStore } from '@store';
import { ThemeProvider } from '@ui/theme';
import { ContainerProvider, createContainer, type AppContainer } from './container';

export interface AppRootProps {
  container?: AppContainer;
}

export const AppRoot: React.FC<AppRootProps> = ({ container: injected }) => {
  const isDarkMode = useColorScheme() === 'dark';
  const container = useMemo(() => injected ?? createContainer(), [injected]);
  const [ready, setReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const setHasCompletedOnboarding = useAppStore(
    s => s.setHasCompletedOnboarding,
  );
  const setProfile = useAppStore(s => s.setProfile);
  const setSettings = useAppStore(s => s.setSettings);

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
  }, [container, setHasCompletedOnboarding, setProfile, setSettings]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <ContainerProvider container={container}>
          <AuthProvider>
            {initError ? (
              <ScreenContainer scrollable={false}>
                <ErrorView
                  title="Startup Error"
                  message={initError}
                />
              </ScreenContainer>
            ) : !ready ? (
              <ScreenContainer scrollable={false}>
                <LoadingState label="Preparing local storage..." />
              </ScreenContainer>
            ) : (
              <RootNavigator />
            )}
          </AuthProvider>
        </ContainerProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
};

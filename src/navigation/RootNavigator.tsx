import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AlarmOverlayModal, CycleCelebrationModal } from '@components';
import { NotFoundScreen } from '@screens/NotFound';
import { useAppStore } from '@store';
import { MainTabs } from './MainTabs';
import { OnboardingStack } from './OnboardingStack';
import { ROUTES, type RootStackParamList } from './routes';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const hasCompletedOnboarding = useAppStore(s => s.hasCompletedOnboarding);

  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {!hasCompletedOnboarding ? (
          <RootStack.Screen name="OnboardingStack">
            {() => <OnboardingStack />}
          </RootStack.Screen>
        ) : (
          <RootStack.Screen name={ROUTES.MAIN_TABS}>
            {() => <MainTabs />}
          </RootStack.Screen>
        )}
        <RootStack.Screen name={ROUTES.NOT_FOUND} component={NotFoundScreen} />
      </RootStack.Navigator>
      <AlarmOverlayModal />
      <CycleCelebrationModal />
    </NavigationContainer>
  );
};

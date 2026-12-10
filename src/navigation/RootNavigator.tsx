import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthGuard } from '@auth';
import { NotFoundScreen } from '@screens/NotFound';
import { useAppStore } from '@store';
import { AuthStack } from './AuthStack';
import { MainTabs } from './MainTabs';
import { OnboardingStack } from './OnboardingStack';
import { ROUTES, type RootStackParamList } from './routes';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const hasCompletedOnboarding = useAppStore(s => s.hasCompletedOnboarding);
  const [showOptionalSignIn, setShowOptionalSignIn] = useState(false);

  return (
    <NavigationContainer>
      <AuthGuard requireAuth={false}>
        <RootStack.Navigator screenOptions={{ headerShown: false }}>
          {showOptionalSignIn ? (
            <RootStack.Screen name="AuthStack">
              {() => <AuthStack onDone={() => setShowOptionalSignIn(false)} />}
            </RootStack.Screen>
          ) : !hasCompletedOnboarding ? (
            <RootStack.Screen name="OnboardingStack">
              {() => <OnboardingStack />}
            </RootStack.Screen>
          ) : (
            <RootStack.Screen name={ROUTES.MAIN_TABS}>
              {() => (
                <MainTabs onOpenSignIn={() => setShowOptionalSignIn(true)} />
              )}
            </RootStack.Screen>
          )}
          <RootStack.Screen name={ROUTES.NOT_FOUND} component={NotFoundScreen} />
        </RootStack.Navigator>
      </AuthGuard>
    </NavigationContainer>
  );
};

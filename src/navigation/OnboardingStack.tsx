import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingScreen } from '@screens/Onboarding';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export const OnboardingStack: React.FC<{ onComplete?: () => void }> = ({
  onComplete,
}) => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={ROUTES.ONBOARDING}>
      {() => <OnboardingScreen onComplete={onComplete} />}
    </Stack.Screen>
  </Stack.Navigator>
);

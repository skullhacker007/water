import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SignInScreen } from '@screens/SignIn';
import { ROUTES } from './routes';

const Stack = createNativeStackNavigator();

export const AuthStack: React.FC<{
  onDone?: () => void;
}> = ({ onDone }) => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name={ROUTES.SIGN_IN}>
      {() => <SignInScreen onSkip={onDone} onSuccess={onDone} />}
    </Stack.Screen>
  </Stack.Navigator>
);

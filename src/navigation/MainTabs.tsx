import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DashboardScreen } from '@screens/Dashboard';
import { RoutineScreen } from '@screens/Routine';
import { SettingsScreen } from '@screens/Settings';
import { WaterTrackerScreen } from '@screens/WaterTracker';
import { useTheme } from '@ui/theme';
import { ROUTES, type MainTabParamList } from './routes';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs: React.FC<{ onOpenSignIn?: () => void }> = ({
  onOpenSignIn,
}) => {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
      }}>
      <Tab.Screen
        name={ROUTES.DASHBOARD}
        component={DashboardScreen}
        options={{ title: 'Today' }}
      />
      <Tab.Screen
        name={ROUTES.WATER_TRACKER}
        component={WaterTrackerScreen}
        options={{ title: 'Water' }}
      />
      <Tab.Screen
        name={ROUTES.ROUTINE}
        component={RoutineScreen}
        options={{ title: 'Routine' }}
      />
      <Tab.Screen name={ROUTES.SETTINGS} options={{ title: 'Settings' }}>
        {() => <SettingsScreen onOpenSignIn={onOpenSignIn} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

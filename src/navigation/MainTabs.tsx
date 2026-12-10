import React, { useEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from '@components/common';
import { DashboardScreen } from '@screens/Dashboard';
import { RoutineScreen } from '@screens/Routine';
import { SettingsScreen } from '@screens/Settings';
import { WaterTrackerScreen } from '@screens/WaterTracker';
import { useTheme } from '@ui/theme';
import { ROUTES, type MainTabParamList } from './routes';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TabBarIcon: React.FC<{
  name: IconName;
  focused: boolean;
  color: string;
}> = ({ name, focused, color }) => {
  const scale = useRef(new Animated.Value(focused ? 1.06 : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: focused ? 1.08 : 1,
      speed: 20,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }, [focused, scale]);

  return (
    <Animated.View
      style={[
        styles.iconPill,
        {
          backgroundColor: 'transparent',
          transform: [{ scale }],
        },
      ]}>
      <Icon name={name} size={22} color={color} focused={focused} />
    </Animated.View>
  );
};

export const MainTabs: React.FC = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'ios' ? 20 : 10);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarActiveBackgroundColor: 'transparent',
        tabBarInactiveBackgroundColor: 'transparent',
        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',
        tabBarItemStyle: {
          backgroundColor: 'transparent',
        },
        tabBarLabelStyle: {
          fontFamily: theme.typography.fontFamily.semibold,
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          borderTopWidth: 1,
          height: 60 + bottomPad,
          paddingTop: 6,
          paddingBottom: bottomPad,
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
          shadowRadius: 12,
          elevation: 10,
        },
        tabBarIcon: ({ focused, color }) => {
          const iconMap: Record<keyof MainTabParamList, IconName> = {
            [ROUTES.DASHBOARD]: 'today',
            [ROUTES.WATER_TRACKER]: 'water',
            [ROUTES.ROUTINE]: 'routine',
            [ROUTES.SETTINGS]: 'settings',
          };
          return (
            <TabBarIcon
              name={iconMap[route.name]}
              focused={focused}
              color={color}
            />
          );
        },
      })}>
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
        options={{ title: 'Schedule' }}
      />
      <Tab.Screen
        name={ROUTES.SETTINGS}
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconPill: {
    width: 46,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

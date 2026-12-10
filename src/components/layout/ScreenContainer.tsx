import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@ui/theme';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scrollable = true,
}) => {
  const theme = useTheme();

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: theme.colors.background },
      ]}>
      {scrollable ? (
        <ScrollView
          contentContainerStyle={{
            padding: theme.spacing.lg,
            flexGrow: 1,
          }}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, { padding: theme.spacing.lg }]}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
});

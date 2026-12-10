import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useResponsive } from '@ui/responsive';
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
  const { horizontalPadding, maxContentWidth } = useResponsive();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[
        styles.safe,
        { backgroundColor: theme.colors.background },
      ]}>
      {scrollable ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: horizontalPadding,
              paddingTop: theme.spacing.md,
              paddingBottom: theme.spacing.xxl,
            },
          ]}>
          <View style={[styles.inner, { maxWidth: maxContentWidth }]}>
            {children}
          </View>
        </ScrollView>
      ) : (
        <View
          style={[
            styles.flex,
            {
              paddingHorizontal: horizontalPadding,
              paddingVertical: theme.spacing.md,
            },
          ]}>
          <View style={[styles.inner, styles.flex, { maxWidth: maxContentWidth }]}>
            {children}
          </View>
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
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
});

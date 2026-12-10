import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useResponsive } from '@ui/responsive';
import { useTheme } from '@ui/theme';

export interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  /** Optional full-width visual rendered in the bottom empty space. */
  bottomVisual?: React.ReactNode;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  scrollable = true,
  bottomVisual,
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
              paddingTop: theme.spacing.md,
              paddingBottom: bottomVisual ? 0 : theme.spacing.xxl,
            },
          ]}>
          <View
            style={[
              styles.contentSlot,
              { paddingHorizontal: horizontalPadding },
            ]}>
            <View style={[styles.inner, { maxWidth: maxContentWidth }]}>
              {children}
            </View>
          </View>
          {bottomVisual ? (
            <View style={styles.bottomVisualSlot}>{bottomVisual}</View>
          ) : null}
        </ScrollView>
      ) : (
        <View style={styles.flex}>
          <View
            style={[
              styles.contentSlot,
              {
                paddingHorizontal: horizontalPadding,
                paddingTop: theme.spacing.md,
              },
            ]}>
            <View style={[styles.inner, { maxWidth: maxContentWidth }]}>
              {children}
            </View>
          </View>
          {bottomVisual ? (
            <View style={styles.bottomVisualSlot}>{bottomVisual}</View>
          ) : null}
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
  contentSlot: {
    width: '100%',
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  bottomVisualSlot: {
    width: '100%',
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
});

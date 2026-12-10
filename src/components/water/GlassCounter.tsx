import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';
import { formatLiters } from '@utils';

export interface GlassCounterProps {
  consumedGlasses: number;
  goalGlasses: number;
  totalMl: number;
  goalMl: number;
}

export const GlassCounter: React.FC<GlassCounterProps> = ({
  consumedGlasses,
  goalGlasses,
  totalMl,
  goalMl,
}) => {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={`${consumedGlasses} of ${goalGlasses} glasses consumed, ${totalMl} of ${goalMl} milliliters`}
      style={styles.container}>
      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.size.xxl,
          fontWeight: theme.typography.weight.bold,
        }}>
        {consumedGlasses} / {goalGlasses} glasses
      </Text>
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontSize: theme.typography.size.sm,
          marginTop: theme.spacing.xxs,
        }}>
        {totalMl} ml of {formatLiters(goalMl)} goal
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
});

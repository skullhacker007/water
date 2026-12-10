import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';

export interface IntakeHistoryItemProps {
  amountMl: number;
  timeLabel: string;
}

export const IntakeHistoryItem: React.FC<IntakeHistoryItemProps> = ({
  amountMl,
  timeLabel,
}) => {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={`${amountMl} milliliters at ${timeLabel}`}
      style={[
        styles.row,
        {
          paddingVertical: theme.spacing.sm,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.size.md,
          fontWeight: theme.typography.weight.medium,
        }}>
        +{amountMl} ml
      </Text>
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontSize: theme.typography.size.sm,
        }}>
        {timeLabel}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});

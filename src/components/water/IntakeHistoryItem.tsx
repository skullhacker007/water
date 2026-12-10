import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Icon } from '@components/common';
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
          paddingVertical: theme.spacing.sm + 2,
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <View style={styles.left}>
        <View
          style={[
            styles.badge,
            { backgroundColor: theme.colors.primarySoft },
          ]}>
          <Icon name="water" size={16} color={theme.colors.primary} focused />
        </View>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.md,
            fontWeight: theme.typography.weight.semibold,
          }}>
          +{amountMl} ml
        </Text>
      </View>
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontSize: theme.typography.size.sm,
          fontWeight: theme.typography.weight.medium,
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
    borderBottomWidth: 1,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

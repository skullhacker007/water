import React from 'react';
import { StyleSheet, Switch as RNSwitch, Text, View } from 'react-native';
import { Badge } from '@components/common';
import { useTheme } from '@ui/theme';

export interface ReminderRowProps {
  title: string;
  timeLabel: string;
  typeLabel: string;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
}

export const ReminderRow: React.FC<ReminderRowProps> = ({
  title,
  timeLabel,
  typeLabel,
  enabled,
  onToggle,
}) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          paddingVertical: theme.spacing.md,
          borderBottomWidth: 1,
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <View style={styles.info}>
        <View style={[styles.topLine, { gap: theme.spacing.sm }]}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.size.md,
              fontWeight: theme.typography.weight.semibold,
            }}>
            {timeLabel}
          </Text>
          <Badge label={typeLabel} tone={enabled ? 'primary' : 'neutral'} />
        </View>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.size.sm,
            marginTop: theme.spacing.xxs,
          }}>
          {title}
        </Text>
      </View>
      <RNSwitch
        accessibilityLabel={`Toggle ${title} at ${timeLabel}`}
        value={enabled}
        onValueChange={onToggle}
        trackColor={{
          false: theme.colors.border,
          true: theme.colors.primary,
        }}
        thumbColor={theme.colors.surface}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  info: {
    flex: 1,
    paddingRight: 12,
  },
  topLine: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

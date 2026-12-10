import React from 'react';
import { StyleSheet, Switch as RNSwitch, Text, View } from 'react-native';
import { Badge, Icon } from '@components/common';
import { useTheme } from '@ui/theme';
import { formatTime12h } from '@utils';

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
          borderBottomColor: theme.colors.border,
        },
      ]}>
      <View
        style={[
          styles.iconBox,
          {
            backgroundColor: enabled
              ? theme.colors.primarySoft
              : theme.colors.surfaceMuted,
          },
        ]}>
        <Icon
          name="bell"
          size={18}
          color={enabled ? theme.colors.primary : theme.colors.textSecondary}
          focused={enabled}
        />
      </View>
      <View style={styles.info}>
        <View style={[styles.topLine, { gap: theme.spacing.sm }]}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.size.md,
              fontWeight: theme.typography.weight.bold,
            }}>
            {formatTime12h(timeLabel)}
          </Text>
          <Badge label={typeLabel} tone={enabled ? 'primary' : 'neutral'} />
        </View>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.size.sm,
            marginTop: 2,
          }}>
          {title}
        </Text>
      </View>
      <RNSwitch
        accessibilityLabel={`Toggle ${title} at ${formatTime12h(timeLabel)}`}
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
    borderBottomWidth: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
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

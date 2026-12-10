import React from 'react';
import {
  StyleSheet,
  Switch as RNSwitch,
  Text,
  View,
} from 'react-native';
import { Card, Icon } from '@components/common';
import { useProfile } from '@hooks';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';
import { formatTime12h } from '@utils';

export const WakeBedAlarmCard: React.FC = () => {
  const theme = useTheme();
  const { profile } = useProfile();

  const wakeAlarmEnabled = useAppStore(s => s.wakeAlarmEnabled);
  const bedtimeAlarmEnabled = useAppStore(s => s.bedtimeAlarmEnabled);
  const setWakeAlarmEnabled = useAppStore(s => s.setWakeAlarmEnabled);
  const setBedtimeAlarmEnabled = useAppStore(s => s.setBedtimeAlarmEnabled);

  const wakeTime = profile?.wakeTime ?? '09:00';
  const bedTime = profile?.bedTime ?? '22:00';

  const rows = [
    {
      key: 'wake' as const,
      title: 'Wake-Up Alert (Routine only)',
      time: formatTime12h(wakeTime),
      enabled: wakeAlarmEnabled,
      onToggle: setWakeAlarmEnabled,
    },
    {
      key: 'bedtime' as const,
      title: 'Bedtime Alert (Sleep only)',
      time: formatTime12h(bedTime),
      enabled: bedtimeAlarmEnabled,
      onToggle: setBedtimeAlarmEnabled,
    },
  ];

  return (
    <Card style={{ marginBottom: theme.spacing.lg }}>
      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.size.md,
          fontWeight: theme.typography.weight.bold,
          marginBottom: theme.spacing.sm,
        }}>
        Wake Up &amp; Bedtime Alarms
      </Text>

      {rows.map((row, idx) => (
        <View
          key={row.key}
          style={[
            styles.row,
            idx === 0 && {
              borderBottomWidth: 1,
              borderBottomColor: theme.colors.border,
            },
          ]}>
          <View style={styles.left}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: row.enabled
                    ? theme.colors.primarySoft
                    : theme.colors.surfaceMuted,
                },
              ]}>
              <Icon
                name="routine"
                size={18}
                color={
                  row.enabled
                    ? theme.colors.primary
                    : theme.colors.textSecondary
                }
                focused={row.enabled}
              />
            </View>
            <View>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.size.sm,
                  fontWeight: theme.typography.weight.bold,
                }}>
                {row.title}
              </Text>
              <Text
                style={{
                  color: row.enabled
                    ? theme.colors.primary
                    : theme.colors.textSecondary,
                  fontSize: theme.typography.size.sm,
                  fontWeight: theme.typography.weight.bold,
                  marginTop: 2,
                }}>
                {row.time}
              </Text>
            </View>
          </View>

          <View style={styles.right}>
            <RNSwitch
              accessibilityLabel={`Toggle ${row.title}`}
              value={row.enabled}
              onValueChange={row.onToggle}
              trackColor={{
                false: theme.colors.border,
                true: theme.colors.primary,
              }}
              thumbColor={theme.colors.surface}
            />
          </View>
        </View>
      ))}
    </Card>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

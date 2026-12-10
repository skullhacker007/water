import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, Button, Card, Icon, Switch } from '@components/common';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';

const INTERVAL_PRESETS = [
  { seconds: 10, label: '10s Test' },
  { seconds: 15 * 60, label: '15m' },
  { seconds: 30 * 60, label: '30m' },
  { seconds: 45 * 60, label: '45m' },
  { seconds: 60 * 60, label: '60m' },
];

function formatCountdown(msRemaining: number): string {
  const totalSec = Math.max(0, Math.ceil(msRemaining / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const IntervalAlarmCard: React.FC = () => {
  const theme = useTheme();
  const intervalAlarmEnabled = useAppStore(s => s.intervalAlarmEnabled);
  const intervalSeconds = useAppStore(s => s.intervalSeconds);
  const nextAlarmAt = useAppStore(s => s.nextAlarmAt);
  const startIntervalAlarm = useAppStore(s => s.startIntervalAlarm);
  const stopIntervalAlarm = useAppStore(s => s.stopIntervalAlarm);
  const triggerAlarmNow = useAppStore(s => s.triggerAlarmNow);

  const [remainingText, setRemainingText] = useState<string>('00:00');

  useEffect(() => {
    if (!intervalAlarmEnabled || nextAlarmAt === null) {
      setRemainingText('00:00');
      return;
    }
    const update = () => {
      setRemainingText(formatCountdown(nextAlarmAt - Date.now()));
    };
    update();
    const id = setInterval(update, 500);
    return () => clearInterval(id);
  }, [intervalAlarmEnabled, nextAlarmAt]);

  return (
    <Card style={{ marginBottom: theme.spacing.lg }}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.iconBox,
              {
                backgroundColor: intervalAlarmEnabled
                  ? theme.colors.primarySoft
                  : theme.colors.surfaceMuted,
              },
            ]}>
            <Icon
              name="bell"
              size={20}
              color={
                intervalAlarmEnabled
                  ? theme.colors.primary
                  : theme.colors.textSecondary
              }
              focused={intervalAlarmEnabled}
            />
          </View>
          <View>
            <Text
              style={{
                color: theme.colors.textPrimary,
                fontSize: theme.typography.size.md,
                fontWeight: theme.typography.weight.bold,
              }}>
              Interval Water Alarm
            </Text>
            <Text
              style={{
                color: theme.colors.textSecondary,
                fontSize: theme.typography.size.xs,
                marginTop: 2,
              }}>
              {intervalAlarmEnabled
                ? `Next alarm in ${remainingText}`
                : 'Off — choose an interval to start'}
            </Text>
          </View>
        </View>
        <Badge
          label={intervalAlarmEnabled ? remainingText : 'Off'}
          tone={intervalAlarmEnabled ? 'primary' : 'neutral'}
        />
      </View>

      <View style={styles.presetRow}>
        {INTERVAL_PRESETS.map(preset => {
          const active = intervalSeconds === preset.seconds;
          return (
            <Pressable
              key={preset.seconds}
              onPress={() => startIntervalAlarm(preset.seconds)}
              style={[
                styles.presetPill,
                {
                  backgroundColor: active
                    ? theme.colors.primary
                    : theme.colors.surfaceMuted,
                  borderColor: active
                    ? theme.colors.primary
                    : theme.colors.border,
                },
              ]}>
              <Text
                style={{
                  color: active
                    ? theme.colors.textInverse
                    : theme.colors.textPrimary,
                  fontSize: theme.typography.size.xs,
                  fontWeight: theme.typography.weight.semibold,
                }}>
                {preset.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Switch
        label="Enable Interval Alarm"
        description="Rings until you turn it off and drink"
        value={intervalAlarmEnabled}
        onValueChange={enabled => {
          if (enabled) {
            startIntervalAlarm(intervalSeconds);
          } else {
            stopIntervalAlarm();
          }
        }}
      />

      <View style={{ marginTop: theme.spacing.sm }}>
        <Button
          label="Test Alarm Now"
          variant="secondary"
          onPress={triggerAlarmNow}
          testID="test-interval-alarm"
        />
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  presetPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
});

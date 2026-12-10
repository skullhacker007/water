import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FadeInView,
  Header,
  Icon,
  IntervalAlarmCard,
  ReminderRow,
  ScreenContainer,
  TextField,
  TimePickerField,
  WakeBedAlarmCard,
} from '@components';
import { computeGlassesConsumed } from '@domain/hydration';
import type { ReminderType } from '@domain/model';
import {
  generateRoutineSchedule,
  rebalanceHydrationSchedule,
} from '@domain/schedule';
import {
  useDailyTotal,
  useProfile,
  useReminders,
  useSettings,
} from '@hooks';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';
import { formatLiters, formatTime12h } from '@utils';

const REMINDER_TYPES: { key: ReminderType; label: string }[] = [
  { key: 'hydration', label: 'Hydration' },
  { key: 'wake', label: 'Wake' },
  { key: 'bedtime', label: 'Bedtime' },
];

export const RoutineScreen: React.FC = () => {
  const theme = useTheme();
  const { reminders, refresh, addReminder, toggleReminder } = useReminders();
  const { profile } = useProfile();
  const { settings } = useSettings();
  const { todayTotalMl, glassSizeMl, dailyGoalMl } = useDailyTotal();
  const preBedtimeGlassEnabled = useAppStore(s => s.preBedtimeGlassEnabled);
  const syncHydrationSchedule = useAppStore(s => s.syncHydrationSchedule);
  const showToast = useAppStore(s => s.showToast);

  const [title, setTitle] = useState('Drink water');
  const [time, setTime] = useState('10:30');
  const [reminderType, setReminderType] = useState<ReminderType>('hydration');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const wakeTime = profile?.wakeTime ?? '09:00';
  const bedTime = profile?.bedTime ?? '22:00';
  const consumedGlasses = computeGlassesConsumed(todayTotalMl, glassSizeMl);

  const cycleSlots = useMemo(() => {
    try {
      return generateRoutineSchedule({
        wakeTime,
        bedTime,
        dailyGoalMl: settings.dailyWaterGoalMl ?? dailyGoalMl,
        glassSizeMl,
        preBedtimeGlassEnabled,
      });
    } catch {
      return [];
    }
  }, [
    bedTime,
    dailyGoalMl,
    glassSizeMl,
    preBedtimeGlassEnabled,
    settings.dailyWaterGoalMl,
    wakeTime,
  ]);

  const syncedPlan = useMemo(() => {
    const now = new Date();
    const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    try {
      return rebalanceHydrationSchedule({
        wakeTime,
        bedTime,
        dailyGoalMl: settings.dailyWaterGoalMl ?? dailyGoalMl,
        glassSizeMl,
        consumedMl: todayTotalMl,
        nowHHMM,
        preBedtimeGlassEnabled,
      });
    } catch {
      return null;
    }
  }, [
    bedTime,
    dailyGoalMl,
    glassSizeMl,
    preBedtimeGlassEnabled,
    settings.dailyWaterGoalMl,
    todayTotalMl,
    wakeTime,
  ]);

  const handleAdd = async () => {
    setError(undefined);
    try {
      await addReminder({
        title,
        reminderType,
        scheduledTime: time,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add reminder.');
    }
  };

  let hydrationIndex = 0;

  return (
    <ScreenContainer>
      <FadeInView delay={20}>
        <Header
          title="Schedule"
          subtitle="Daily water cycle from wake up to bedtime"
        />
      </FadeInView>

      <FadeInView delay={55}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={styles.cycleHeader}>
            <View>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.size.md,
                  fontWeight: theme.typography.weight.bold,
                }}>
                Daily Water Cycle
              </Text>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.size.xs,
                  marginTop: 2,
                }}>
                {formatTime12h(wakeTime)} → {formatTime12h(bedTime)} •{' '}
                {glassSizeMl} ml / glass
              </Text>
            </View>
            <Badge label={formatLiters(dailyGoalMl)} tone="primary" />
          </View>

          {syncedPlan && syncedPlan.status === 'behind' ? (
            <View
              style={[
                styles.syncStrip,
                {
                  backgroundColor: theme.colors.warningSoft,
                  borderColor: theme.colors.warning,
                },
              ]}>
              <Text
                style={{
                  flex: 1,
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.size.xs,
                  fontWeight: theme.typography.weight.semibold,
                }}>
                {`Missed ${syncedPlan.missedCount} slot(s) • Next synced: ${
                  syncedPlan.nextRecommendedTime
                    ? formatTime12h(syncedPlan.nextRecommendedTime)
                    : 'Now'
                }`}
              </Text>
              <Pressable
                onPress={() => {
                  syncHydrationSchedule();
                  showToast('Schedule synced to remaining hours', 'success');
                }}
                style={[
                  styles.syncNowBtn,
                  { backgroundColor: theme.colors.primary },
                ]}>
                <Text
                  style={{
                    color: theme.colors.textInverse,
                    fontSize: theme.typography.size.xs,
                    fontWeight: theme.typography.weight.bold,
                  }}>
                  Sync
                </Text>
              </Pressable>
            </View>
          ) : null}

          <View style={styles.cycleList}>
            {cycleSlots.map((slot, idx) => {
              const isHydration =
                slot.reminderType === 'hydration' ||
                slot.reminderType === 'sleep_prep';
              if (isHydration) {
                hydrationIndex += 1;
              }
              const glassNumber = hydrationIndex;
              const isDone = isHydration && glassNumber <= consumedGlasses;
              const isLast = idx === cycleSlots.length - 1;

              return (
                <View
                  key={`${slot.reminderType}-${slot.scheduledTime}-${idx}`}
                  style={[
                    styles.cycleRow,
                    !isLast && {
                      borderBottomWidth: 1,
                      borderBottomColor: theme.colors.border,
                    },
                  ]}>
                  <View style={styles.cycleLeft}>
                    <View
                      style={[
                        styles.cycleIcon,
                        {
                          backgroundColor: isDone
                            ? theme.colors.primary
                            : isHydration
                            ? theme.colors.primarySoft
                            : theme.colors.surfaceMuted,
                        },
                      ]}>
                      <Icon
                        name={
                          isHydration
                            ? isDone
                              ? 'check'
                              : 'water'
                            : 'routine'
                        }
                        size={16}
                        color={
                          isDone
                            ? theme.colors.textInverse
                            : isHydration
                            ? theme.colors.primary
                            : theme.colors.textSecondary
                        }
                        focused={isHydration || isDone}
                      />
                    </View>
                    <View style={styles.cycleTextCol}>
                      <Text
                        style={{
                          color: theme.colors.textPrimary,
                          fontSize: theme.typography.size.sm,
                          fontWeight: theme.typography.weight.bold,
                        }}>
                        {isHydration
                          ? `Glass ${glassNumber} • ${glassSizeMl} ml`
                          : slot.title}
                      </Text>
                      <Text
                        style={{
                          color: theme.colors.textSecondary,
                          fontSize: theme.typography.size.xs,
                          marginTop: 1,
                        }}>
                        {isHydration
                          ? isDone
                            ? 'Completed'
                            : 'Scheduled glass'
                          : slot.reminderType === 'wake'
                          ? 'Wake Up'
                          : 'Bedtime'}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={{
                      color: isDone
                        ? theme.colors.success
                        : isHydration
                        ? theme.colors.primary
                        : theme.colors.textPrimary,
                      fontSize: theme.typography.size.sm,
                      fontWeight: theme.typography.weight.bold,
                    }}>
                    {formatTime12h(slot.scheduledTime)}
                  </Text>
                </View>
              );
            })}
          </View>
        </Card>
      </FadeInView>

      <FadeInView delay={95}>
        <WakeBedAlarmCard />
      </FadeInView>

      <FadeInView delay={115}>
        <IntervalAlarmCard />
      </FadeInView>

      <FadeInView delay={130}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.size.md,
              fontWeight: theme.typography.weight.bold,
              marginBottom: theme.spacing.sm,
            }}>
            Add Custom Reminder
          </Text>

          <View style={styles.typeRow}>
            {REMINDER_TYPES.map(item => {
              const active = reminderType === item.key;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setReminderType(item.key)}
                  style={[
                    styles.typePill,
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
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextField
            label="Reminder Title"
            value={title}
            onChangeText={setTitle}
          />
          <TimePickerField
            label="Time"
            value={time}
            onChangeText={setTime}
            errorText={error}
          />
          <Button
            label="Add Reminder"
            leftIcon={
              <Icon name="plus" size={16} color={theme.colors.textInverse} />
            }
            onPress={handleAdd}
          />
        </Card>
      </FadeInView>

      <FadeInView delay={170}>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.lg,
            fontWeight: theme.typography.weight.bold,
            marginBottom: theme.spacing.sm,
          }}>
          Custom Reminders
        </Text>

        {reminders.length === 0 ? (
          <EmptyState
            title="No custom reminders"
            description="Your wake-to-bedtime water cycle is shown above. Add extra reminders here if needed."
          />
        ) : (
          <Card>
            <View>
              {reminders.map(rem => (
                <ReminderRow
                  key={rem.id}
                  title={rem.title}
                  timeLabel={rem.scheduledTime}
                  typeLabel={rem.reminderType}
                  enabled={rem.enabled}
                  onToggle={enabled => toggleReminder(rem.id, enabled)}
                />
              ))}
            </View>
          </Card>
        )}
      </FadeInView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  cycleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cycleList: {
    marginTop: 4,
  },
  cycleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  cycleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  cycleIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cycleTextCol: {
    flex: 1,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  typePill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
  },
  syncStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  syncNowBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
});

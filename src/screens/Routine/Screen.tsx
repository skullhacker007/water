import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Card,
  FadeInView,
  Header,
  Icon,
  ScreenContainer,
  WakeBedAlarmCard,
} from '@components';
import {
  computeGlassesConsumed,
  computeGoalGlasses,
} from '@domain/hydration';
import {
  formatLocalTime,
  generateRoutineSchedule,
  rebalanceHydrationSchedule,
  toMinutesSinceMidnight,
} from '@domain/schedule';
import { useDailyTotal, useProfile, useSettings } from '@hooks';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';
import { formatLiters, formatTime12h } from '@utils';

export const RoutineScreen: React.FC = () => {
  const theme = useTheme();
  const { profile } = useProfile();
  const { settings } = useSettings();
  const { todayTotalMl, glassSizeMl, dailyGoalMl } = useDailyTotal();
  const preBedtimeGlassEnabled = useAppStore(s => s.preBedtimeGlassEnabled);
  const syncHydrationSchedule = useAppStore(s => s.syncHydrationSchedule);
  const showToast = useAppStore(s => s.showToast);

  const wakeTime = profile?.wakeTime ?? '09:00';
  const bedTime = profile?.bedTime ?? '22:00';
  const effectiveGoalMl = settings.dailyWaterGoalMl ?? dailyGoalMl;
  const goalGlasses = computeGoalGlasses(effectiveGoalMl, glassSizeMl);
  const consumedGlasses = computeGlassesConsumed(todayTotalMl, glassSizeMl);

  const cycleSlots = useMemo(() => {
    try {
      const base = generateRoutineSchedule({
        wakeTime,
        bedTime,
        dailyGoalMl: effectiveGoalMl,
        glassSizeMl,
        preBedtimeGlassEnabled,
      });

      const wakeSlot = base.find(s => s.reminderType === 'wake');
      const bedSlot = base.find(s => s.reminderType === 'bedtime');
      const existingHydration = base.filter(
        s => s.reminderType === 'hydration',
      );

      let syncedHydration = existingHydration;
      if (existingHydration.length > goalGlasses) {
        syncedHydration = existingHydration.slice(0, goalGlasses);
      } else if (existingHydration.length < goalGlasses) {
        const wakeMin = toMinutesSinceMidnight(wakeTime);
        const bedMin = toMinutesSinceMidnight(bedTime);
        const awakeMinutes =
          bedMin > wakeMin ? bedMin - wakeMin : 24 * 60 - wakeMin + bedMin;
        const startOffset = 30;
        const endOffset = Math.max(startOffset + 15, awakeMinutes - 30);
        const span = endOffset - startOffset;
        syncedHydration = Array.from({ length: goalGlasses }, (_, i) => {
          const offset =
            goalGlasses === 1
              ? startOffset
              : Math.round(startOffset + (i * span) / (goalGlasses - 1));
          return {
            title: `Drink ${glassSizeMl} ml water`,
            reminderType: 'hydration' as const,
            scheduledTime: formatLocalTime(wakeMin + offset),
            generatedFrom: 'auto' as const,
          };
        });
      }

      return [
        ...(wakeSlot ? [wakeSlot] : []),
        ...syncedHydration,
        ...(bedSlot ? [bedSlot] : []),
      ];
    } catch {
      return [];
    }
  }, [
    bedTime,
    effectiveGoalMl,
    glassSizeMl,
    goalGlasses,
    preBedtimeGlassEnabled,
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
        <WakeBedAlarmCard />
      </FadeInView>

      <FadeInView delay={95}>
        <Card>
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
                {consumedGlasses}/{goalGlasses} glasses • {glassSizeMl} ml /
                glass
              </Text>
            </View>
            <Badge label={formatLiters(effectiveGoalMl)} tone="primary" />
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

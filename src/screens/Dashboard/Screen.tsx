import React, { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FadeInView,
  GlassCounter,
  Icon,
  IntervalAlarmCard,
  ProgressRing,
  ScreenContainer,
} from '@components';
import {
  computeGlassesConsumed,
  computeGoalGlasses,
  computeProgress,
} from '@domain/hydration';
import { rebalanceHydrationSchedule } from '@domain/schedule';
import { useCurrentTime, useDailyTotal, useProfile } from '@hooks';
import { useAppStore } from '@store';
import { useResponsive } from '@ui/responsive';
import { useTheme } from '@ui/theme';
import { formatLiters, formatTime12h } from '@utils';

export const DashboardScreen: React.FC = () => {
  const theme = useTheme();
  const { ringSize, isCompact } = useResponsive();
  const { timeLabel, dateLabel } = useCurrentTime();
  const { profile } = useProfile();
  const preBedtimeGlassEnabled = useAppStore(s => s.preBedtimeGlassEnabled);
  const syncHydrationSchedule = useAppStore(s => s.syncHydrationSchedule);
  const openCelebration = useAppStore(s => s.openCelebration);
  const showToast = useAppStore(s => s.showToast);
  const {
    todayTotalMl,
    todayEntries,
    glassSizeMl,
    dailyGoalMl,
    refresh,
    addWater,
    undo,
  } = useDailyTotal();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const progress = computeProgress(todayTotalMl, dailyGoalMl);
  const consumedGlasses = computeGlassesConsumed(todayTotalMl, glassSizeMl);
  const goalGlasses = computeGoalGlasses(dailyGoalMl, glassSizeMl);
  const isGoalReached = todayTotalMl >= dailyGoalMl;
  const remainingMl = Math.max(0, dailyGoalMl - todayTotalMl);

  const pacing = useMemo(() => {
    const now = new Date();
    const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;
    try {
      return rebalanceHydrationSchedule({
        wakeTime: profile?.wakeTime ?? '09:00',
        bedTime: profile?.bedTime ?? '22:00',
        dailyGoalMl,
        glassSizeMl,
        consumedMl: todayTotalMl,
        nowHHMM,
        preBedtimeGlassEnabled,
      });
    } catch {
      return null;
    }
  }, [
    dailyGoalMl,
    glassSizeMl,
    preBedtimeGlassEnabled,
    profile?.bedTime,
    profile?.wakeTime,
    todayTotalMl,
  ]);

  return (
    <ScreenContainer>
      {isGoalReached ? (
        <FadeInView delay={20}>
          <View style={styles.goalRow}>
            <Badge label="Goal Reached" tone="success" />
            <Pressable
              onPress={openCelebration}
              style={[
                styles.celebratePill,
                { backgroundColor: theme.colors.successSoft },
              ]}>
              <Text
                style={[
                  styles.celebrateText,
                  { color: theme.colors.success },
                ]}>
                View Celebration
              </Text>
            </Pressable>
          </View>
        </FadeInView>
      ) : null}

      <FadeInView delay={40}>
        <View
          style={[
            styles.clockBanner,
            {
              backgroundColor: theme.colors.surfaceMuted,
              borderColor: theme.colors.primarySoft,
              marginBottom: theme.spacing.md,
            },
          ]}>
          <View style={styles.clockLeft}>
            <View
              style={[
                styles.clockIcon,
                { backgroundColor: theme.colors.surface },
              ]}>
              <Icon
                name="calendar"
                size={18}
                color={theme.colors.primary}
                focused
              />
            </View>
            <View>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: 11,
                  fontWeight: theme.typography.weight.bold,
                  letterSpacing: 0.6,
                }}>
                DATE
              </Text>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: 15,
                  fontWeight: theme.typography.weight.bold,
                  marginTop: 1,
                }}>
                {dateLabel}
              </Text>
            </View>
          </View>

          <View style={styles.clockRight}>
            <Text
              style={{
                color: theme.colors.textSecondary,
                fontSize: 11,
                fontWeight: theme.typography.weight.bold,
                letterSpacing: 0.6,
                textAlign: 'right',
              }}>
              TIME
            </Text>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: 16,
                fontWeight: theme.typography.weight.bold,
                marginTop: 1,
              }}>
              {timeLabel}
            </Text>
          </View>
        </View>
      </FadeInView>

      <FadeInView delay={90}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={[styles.center, { gap: theme.spacing.md }]}>
            <ProgressRing
              progress={progress}
              size={ringSize}
              subLabel={isGoalReached ? 'completed' : 'of daily goal'}
            />
            <GlassCounter
              consumedGlasses={consumedGlasses}
              goalGlasses={goalGlasses}
              totalMl={todayTotalMl}
              goalMl={dailyGoalMl}
            />
          </View>

          <View
            style={[
              styles.actions,
              { marginTop: theme.spacing.lg, gap: theme.spacing.sm },
            ]}>
            <Button
              label={`Log 1 Glass (${glassSizeMl} ml)`}
              leftIcon={
                <Icon name="plus" size={16} color={theme.colors.textInverse} />
              }
              onPress={() => addWater(glassSizeMl)}
              testID="dashboard-log-glass"
            />
            <View
              style={[
                styles.secondaryRow,
                isCompact && styles.secondaryRowCompact,
              ]}>
              <Button
                label="+500 ml Bottle"
                variant="secondary"
                style={styles.flexBtn}
                onPress={() => addWater(500)}
              />
              {todayEntries.length > 0 ? (
                <Button
                  label="Undo Last"
                  variant="ghost"
                  style={styles.flexBtn}
                  leftIcon={
                    <Icon name="undo" size={14} color={theme.colors.textPrimary} />
                  }
                  onPress={undo}
                  testID="dashboard-undo"
                />
              ) : null}
            </View>
          </View>
        </Card>
      </FadeInView>

      <FadeInView delay={160}>
        <View style={[styles.statsGrid, { marginBottom: theme.spacing.lg }]}>
          <View
            style={[
              styles.statBox,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.primarySoft,
              },
            ]}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              REMAINING
            </Text>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>
              {formatLiters(remainingMl)}
            </Text>
          </View>
          <View
            style={[
              styles.statBox,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.primarySoft,
              },
            ]}>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              LOGS TODAY
            </Text>
            <Text
              style={[styles.statValue, { color: theme.colors.textPrimary }]}>
              {todayEntries.length}
            </Text>
          </View>
        </View>
      </FadeInView>

      <FadeInView delay={190}>
        <IntervalAlarmCard />
      </FadeInView>

      {pacing?.status === 'behind' ? (
        <FadeInView delay={205}>
          <Card style={{ marginBottom: theme.spacing.lg }}>
            <View style={styles.syncCardRow}>
              <View
                style={[
                  styles.syncIconBox,
                  { backgroundColor: theme.colors.primarySoft },
                ]}>
                <Icon
                  name="routine"
                  size={18}
                  color={theme.colors.primary}
                  focused
                />
              </View>
              <View style={styles.syncTextWrap}>
                <Text
                  style={[
                    styles.syncTitle,
                    { color: theme.colors.textPrimary },
                  ]}>
                  {`Missed ${pacing.missedCount} scheduled ${
                    pacing.missedCount === 1 ? 'glass' : 'glasses'
                  }`}
                </Text>
                <Text
                  style={[
                    styles.syncSub,
                    { color: theme.colors.textSecondary },
                  ]}>
                  {pacing.nextRecommendedTime
                    ? `Next synced glass at ${formatTime12h(
                        pacing.nextRecommendedTime,
                      )} • every ${Math.round(
                        pacing.recommendedIntervalSeconds / 60,
                      )} min`
                    : 'Rebalance remaining glasses for today'}
                </Text>
              </View>
              <Pressable
                onPress={() => {
                  syncHydrationSchedule();
                  showToast('Remaining hydration schedule synced', 'success');
                }}
                style={[
                  styles.syncBtn,
                  { backgroundColor: theme.colors.primary },
                ]}>
                <Text
                  style={[
                    styles.syncBtnText,
                    { color: theme.colors.textInverse },
                  ]}>
                  Sync
                </Text>
              </Pressable>
            </View>
          </Card>
        </FadeInView>
      ) : null}

      {todayEntries.length === 0 ? (
        <FadeInView delay={220}>
          <EmptyState
            title="No water logged yet"
            description="Tap +1 Glass above to record your first glass today."
          />
        </FadeInView>
      ) : null}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
  },
  actions: {
    width: '100%',
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryRowCompact: {
    flexDirection: 'column',
  },
  flexBtn: {
    flex: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  celebratePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  celebrateText: {
    fontSize: 12,
    fontWeight: '700',
  },
  syncCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  syncIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncTextWrap: {
    flex: 1,
  },
  syncTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  syncSub: {
    fontSize: 11,
    marginTop: 2,
  },
  syncBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  syncBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  clockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
  },
  clockLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  clockRight: {
    alignItems: 'flex-end',
  },
  clockIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

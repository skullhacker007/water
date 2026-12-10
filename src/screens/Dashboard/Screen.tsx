import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FadeInView,
  GlassCounter,
  Header,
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
import { useCurrentTime, useDailyTotal } from '@hooks';
import { useResponsive } from '@ui/responsive';
import { useTheme } from '@ui/theme';

export const DashboardScreen: React.FC = () => {
  const theme = useTheme();
  const { ringSize, isCompact } = useResponsive();
  const { timeLabel, dateLabel } = useCurrentTime();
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

  return (
    <ScreenContainer>
      <FadeInView delay={20}>
        <Header
          title="Today"
          subtitle="Hydration & Routine"
          rightSlot={
            isGoalReached ? (
              <Badge label="Goal Reached" tone="success" />
            ) : undefined
          }
        />
      </FadeInView>

      <FadeInView delay={55}>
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
                name="routine"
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
              {remainingMl} ml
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

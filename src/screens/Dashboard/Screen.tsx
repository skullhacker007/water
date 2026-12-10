import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  GlassCounter,
  Header,
  ProgressRing,
  ScreenContainer,
} from '@components';
import {
  computeGlassesConsumed,
  computeGoalGlasses,
  computeProgress,
} from '@domain/hydration';
import { useDailyTotal } from '@hooks';
import { useTheme } from '@ui/theme';

export const DashboardScreen: React.FC = () => {
  const theme = useTheme();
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

  return (
    <ScreenContainer>
      <Header
        title="Today"
        subtitle="Hydration & Routine"
        rightSlot={
          <Badge
            label={isGoalReached ? 'Goal Reached' : 'Offline Ready'}
            tone={isGoalReached ? 'success' : 'primary'}
          />
        }
      />

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <View style={[styles.center, { gap: theme.spacing.md }]}>
          <ProgressRing progress={progress} />
          <GlassCounter
            consumedGlasses={consumedGlasses}
            goalGlasses={goalGlasses}
            totalMl={todayTotalMl}
            goalMl={dailyGoalMl}
          />
        </View>

        <View style={[styles.actions, { marginTop: theme.spacing.lg, gap: theme.spacing.sm }]}>
          <Button
            label={`+1 Glass (${glassSizeMl} ml)`}
            onPress={() => addWater(glassSizeMl)}
            testID="dashboard-log-glass"
          />
          {todayEntries.length > 0 ? (
            <Button
              label="Undo Last"
              variant="ghost"
              onPress={undo}
              testID="dashboard-undo"
            />
          ) : null}
        </View>
      </Card>

      {todayEntries.length === 0 ? (
        <EmptyState
          title="No water logged yet"
          description="Tap Log Glass above to record your first glass today."
        />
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
});

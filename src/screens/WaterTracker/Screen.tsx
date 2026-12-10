import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Button,
  Card,
  EmptyState,
  FadeInView,
  Header,
  Icon,
  IntakeHistoryItem,
  ScreenContainer,
} from '@components';
import { useDailyTotal } from '@hooks';
import { useTheme } from '@ui/theme';

const QUICK_AMOUNTS = [
  { amountMl: 150, label: 'Small Sip', icon: 'water' as const },
  { amountMl: 250, label: 'Glass', icon: 'water' as const },
  { amountMl: 350, label: 'Large Mug', icon: 'bottle' as const },
  { amountMl: 500, label: 'Bottle', icon: 'bottle' as const },
];

export const WaterTrackerScreen: React.FC = () => {
  const theme = useTheme();
  const {
    todayTotalMl,
    dailyGoalMl,
    todayEntries,
    glassSizeMl,
    refresh,
    addWater,
    undo,
  } = useDailyTotal();

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ScreenContainer>
      <FadeInView delay={20}>
        <Header
          title="Water Tracker"
          subtitle={`${todayTotalMl} ml logged of ${dailyGoalMl} ml goal`}
        />
      </FadeInView>

      <FadeInView delay={80}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.size.md,
              fontWeight: theme.typography.weight.bold,
              marginBottom: theme.spacing.md,
            }}>
            Quick Add
          </Text>

          <View style={styles.grid}>
            {QUICK_AMOUNTS.map(item => (
              <Pressable
                key={item.amountMl}
                onPress={() => addWater(item.amountMl)}
                style={({ pressed }) => [
                  styles.quickTile,
                  {
                    backgroundColor: pressed
                      ? theme.colors.primarySoft
                      : theme.colors.surfaceMuted,
                    borderColor: theme.colors.primarySoft,
                  },
                ]}>
                <View
                  style={[
                    styles.tileIcon,
                    { backgroundColor: theme.colors.surface },
                  ]}>
                  <Icon
                    name={item.icon}
                    size={20}
                    color={theme.colors.primary}
                    focused
                  />
                </View>
                <Text
                  style={{
                    color: theme.colors.primary,
                    fontSize: theme.typography.size.lg,
                    fontWeight: theme.typography.weight.bold,
                    marginTop: 8,
                  }}>
                  +{item.amountMl} ml
                </Text>
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: theme.typography.size.xs,
                    fontWeight: theme.typography.weight.medium,
                    marginTop: 2,
                  }}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ gap: theme.spacing.sm, marginTop: theme.spacing.md }}>
            <Button
              label={`Log Default Glass (${glassSizeMl} ml)`}
              leftIcon={
                <Icon name="plus" size={16} color={theme.colors.textInverse} />
              }
              onPress={() => addWater(glassSizeMl)}
            />
            {todayEntries.length > 0 ? (
              <Button
                label="Undo Last Entry"
                variant="ghost"
                leftIcon={
                  <Icon name="undo" size={14} color={theme.colors.textPrimary} />
                }
                onPress={undo}
              />
            ) : null}
          </View>
        </Card>
      </FadeInView>

      <FadeInView delay={150}>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.lg,
            fontWeight: theme.typography.weight.bold,
            marginBottom: theme.spacing.sm,
          }}>
          Today's Intake
        </Text>

        {todayEntries.length === 0 ? (
          <EmptyState
            title="No entries today"
            description="Your logged glasses and bottles will appear here."
          />
        ) : (
          <Card>
            {todayEntries.map(entry => (
              <IntakeHistoryItem
                key={entry.id}
                amountMl={entry.amountMl}
                timeLabel={new Date(entry.recordedAt).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
                })}
              />
            ))}
          </Card>
        )}
      </FadeInView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickTile: {
    width: '48%',
    flexGrow: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  tileIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

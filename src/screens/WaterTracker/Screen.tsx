import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import {
  Button,
  Card,
  EmptyState,
  Header,
  IntakeHistoryItem,
  ScreenContainer,
} from '@components';
import { useDailyTotal } from '@hooks';
import { useTheme } from '@ui/theme';

export const WaterTrackerScreen: React.FC = () => {
  const theme = useTheme();
  const { todayEntries, glassSizeMl, refresh, addWater, undo } =
    useDailyTotal();

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ScreenContainer>
      <Header title="Water Tracker" subtitle="Log & review today's intake" />

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <View style={{ gap: theme.spacing.sm }}>
          <Button
            label={`Log ${glassSizeMl} ml`}
            onPress={() => addWater(glassSizeMl)}
          />
          <Button
            label="Log 500 ml Bottle"
            variant="secondary"
            onPress={() => addWater(500)}
          />
          {todayEntries.length > 0 ? (
            <Button label="Undo Last Entry" variant="ghost" onPress={undo} />
          ) : null}
        </View>
      </Card>

      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.size.md,
          fontWeight: theme.typography.weight.semibold,
          marginBottom: theme.spacing.sm,
        }}>
        Today's Intake
      </Text>

      {todayEntries.length === 0 ? (
        <EmptyState
          title="No entries today"
          description="Your logged glasses will appear here."
        />
      ) : (
        <Card>
          {todayEntries.map(entry => (
            <IntakeHistoryItem
              key={entry.id}
              amountMl={entry.amountMl}
              timeLabel={new Date(entry.recordedAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            />
          ))}
        </Card>
      )}
    </ScreenContainer>
  );
};

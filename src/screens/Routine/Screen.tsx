import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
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
} from '@components';
import type { ReminderType } from '@domain/model';
import { useReminders } from '@hooks';
import { useTheme } from '@ui/theme';

const REMINDER_TYPES: { key: ReminderType; label: string }[] = [
  { key: 'hydration', label: 'Hydration' },
  { key: 'wake', label: 'Wake' },
  { key: 'bedtime', label: 'Bedtime' },
];

export const RoutineScreen: React.FC = () => {
  const theme = useTheme();
  const { reminders, refresh, addReminder, toggleReminder } = useReminders();

  const [title, setTitle] = useState('Drink water');
  const [time, setTime] = useState('10:30');
  const [reminderType, setReminderType] = useState<ReminderType>('hydration');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    refresh();
  }, [refresh]);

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

  return (
    <ScreenContainer>
      <FadeInView delay={20}>
        <Header
          title="Routine"
          subtitle="Daily hydration & sleep reminders"
        />
      </FadeInView>

      <FadeInView delay={55}>
        <IntervalAlarmCard />
      </FadeInView>

      <FadeInView delay={80}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.size.md,
              fontWeight: theme.typography.weight.bold,
              marginBottom: theme.spacing.sm,
            }}>
            Schedule New Reminder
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

      <FadeInView delay={150}>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.lg,
            fontWeight: theme.typography.weight.bold,
            marginBottom: theme.spacing.sm,
          }}>
          Active Schedule
        </Text>

        {reminders.length === 0 ? (
          <EmptyState
            title="No reminders scheduled"
            description="Add a reminder above to build your daily routine."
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
});

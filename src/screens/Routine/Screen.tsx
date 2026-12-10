import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  Button,
  Card,
  EmptyState,
  Header,
  ReminderRow,
  ScreenContainer,
  TextField,
  TimePickerField,
} from '@components';
import { useReminders } from '@hooks';
import { useTheme } from '@ui/theme';

export const RoutineScreen: React.FC = () => {
  const theme = useTheme();
  const { reminders, refresh, addReminder, toggleReminder } = useReminders();

  const [title, setTitle] = useState('Drink water');
  const [time, setTime] = useState('10:30');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleAdd = async () => {
    setError(undefined);
    try {
      await addReminder({
        title,
        reminderType: 'hydration',
        scheduledTime: time,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add reminder.');
    }
  };

  return (
    <ScreenContainer>
      <Header title="Routine" subtitle="Daily hydration & sleep reminders" />

      <Card style={{ marginBottom: theme.spacing.lg }}>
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
        <Button label="Add Reminder" onPress={handleAdd} />
      </Card>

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
    </ScreenContainer>
  );
};

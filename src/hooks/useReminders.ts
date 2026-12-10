import { useCallback } from 'react';
import { useContainer } from '@app/container';
import {
  createReminder,
  reconcileAlarms,
  type CreateReminderInput,
} from '@services/reminders';
import { useAppStore } from '@store';

export function useReminders() {
  const { reminderRepo, settingsRepo, profileRepo, alarmPort } = useContainer();
  const reminders = useAppStore(s => s.reminders);
  const profile = useAppStore(s => s.profile);
  const setReminders = useAppStore(s => s.setReminders);
  const showToast = useAppStore(s => s.showToast);

  const refresh = useCallback(async () => {
    const list = await reminderRepo.listAll();
    setReminders(list);
  }, [reminderRepo, setReminders]);

  const addReminder = useCallback(
    async (input: CreateReminderInput) => {
      const created = await createReminder(reminderRepo, input, {
        wakeTime: profile?.wakeTime,
        bedTime: profile?.bedTime,
      });
      const list = await reminderRepo.listAll();
      setReminders(list);
      try {
        await reconcileAlarms({
          reminderRepo,
          settingsRepo,
          profileRepo,
          alarmPort,
        });
      } catch {
        showToast('Reminder saved (native alarms not yet active).', 'info');
      }
      return created;
    },
    [
      reminderRepo,
      settingsRepo,
      profileRepo,
      alarmPort,
      profile?.wakeTime,
      profile?.bedTime,
      setReminders,
      showToast,
    ],
  );

  const toggleReminder = useCallback(
    async (id: string, enabled: boolean) => {
      const existing = await reminderRepo.getById(id);
      if (!existing) {
        return;
      }
      await reminderRepo.upsert({
        ...existing,
        enabled,
        updatedAt: Date.now(),
      });
      const list = await reminderRepo.listAll();
      setReminders(list);
      try {
        await reconcileAlarms({
          reminderRepo,
          settingsRepo,
          profileRepo,
          alarmPort,
        });
      } catch {
        // Native alarm bridge may still be a stub
      }
    },
    [reminderRepo, settingsRepo, profileRepo, alarmPort, setReminders],
  );

  return {
    reminders,
    refresh,
    addReminder,
    toggleReminder,
  };
}

import { useCallback } from 'react';
import { useContainer } from '@app/container';
import { saveProfile, type SaveProfileInput } from '@services/profile';
import { syncAutoCycleReminders } from '@services/reminders';
import { useAppStore } from '@store';

export function useProfile() {
  const { profileRepo, reminderRepo, settingsRepo, alarmPort } = useContainer();
  const profile = useAppStore(s => s.profile);
  const hasCompletedOnboarding = useAppStore(s => s.hasCompletedOnboarding);
  const setProfile = useAppStore(s => s.setProfile);
  const setReminders = useAppStore(s => s.setReminders);
  const setHasCompletedOnboarding = useAppStore(
    s => s.setHasCompletedOnboarding,
  );
  const showToast = useAppStore(s => s.showToast);

  const refresh = useCallback(async () => {
    const loaded = await profileRepo.get();
    setProfile(loaded);
    setHasCompletedOnboarding(loaded !== null);
  }, [profileRepo, setProfile, setHasCompletedOnboarding]);

  const updateProfile = useCallback(
    async (input: SaveProfileInput) => {
      const saved = await saveProfile(profileRepo, input);
      setProfile(saved);
      setHasCompletedOnboarding(true);
      const syncedReminders = await syncAutoCycleReminders({
        reminderRepo,
        settingsRepo,
        profileRepo,
        alarmPort,
      });
      setReminders(syncedReminders);
      showToast('Profile & schedule synced', 'success');
      return saved;
    },
    [
      profileRepo,
      reminderRepo,
      settingsRepo,
      alarmPort,
      setProfile,
      setReminders,
      setHasCompletedOnboarding,
      showToast,
    ],
  );

  return {
    profile,
    hasCompletedOnboarding,
    refresh,
    updateProfile,
  };
}

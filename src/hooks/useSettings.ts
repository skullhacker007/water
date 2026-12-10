import { useCallback } from 'react';
import { useContainer } from '@app/container';
import { saveSettings, type SaveSettingsInput } from '@services/settings';
import { useAppStore } from '@store';

export function useSettings() {
  const { settingsRepo } = useContainer();
  const settings = useAppStore(s => s.settings);
  const setSettings = useAppStore(s => s.setSettings);
  const showToast = useAppStore(s => s.showToast);

  const refresh = useCallback(async () => {
    const loaded = await settingsRepo.get();
    setSettings(loaded);
  }, [settingsRepo, setSettings]);

  const updateSettings = useCallback(
    async (patch: Partial<SaveSettingsInput>) => {
      const nextInput: SaveSettingsInput = {
        glassSizeMl: patch.glassSizeMl ?? settings.glassSizeMl,
        dailyWaterGoalMl:
          patch.dailyWaterGoalMl !== undefined
            ? patch.dailyWaterGoalMl
            : settings.dailyWaterGoalMl,
        goalIsManual: patch.goalIsManual ?? settings.goalIsManual,
        voiceEnabled: patch.voiceEnabled ?? settings.voiceEnabled,
        soundEnabled: patch.soundEnabled ?? settings.soundEnabled,
        vibrationEnabled: patch.vibrationEnabled ?? settings.vibrationEnabled,
        remindersEnabled: patch.remindersEnabled ?? settings.remindersEnabled,
        aiProvider:
          patch.aiProvider !== undefined ? patch.aiProvider : settings.aiProvider,
      };
      const saved = await saveSettings(settingsRepo, nextInput);
      setSettings(saved);
      showToast('Settings updated', 'success');
      return saved;
    },
    [settingsRepo, settings, setSettings, showToast],
  );

  return {
    settings,
    refresh,
    updateSettings,
  };
}

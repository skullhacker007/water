import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Button,
  Card,
  FadeInView,
  RiverWater,
  ScreenContainer,
  TextField,
  TimePickerField,
} from '@components';
import { calculateHydrationTarget } from '@domain/hydration';
import { useAlarmSound, useProfile, useSettings } from '@hooks';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';

export interface OnboardingScreenProps {
  onComplete?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
}) => {
  const theme = useTheme();
  const { updateProfile } = useProfile();
  const { settings, updateSettings } = useSettings();
  const { startWaterFlowSound, stopWaterFlowSound } = useAlarmSound();
  const startIntervalAlarm = useAppStore(s => s.startIntervalAlarm);
  const syncHydrationSchedule = useAppStore(s => s.syncHydrationSchedule);

  const [wakeTime, setWakeTime] = useState('09:00');
  const [bedTime, setBedTime] = useState('22:00');
  const [ageText, setAgeText] = useState('28');
  const [weightKgText, setWeightKgText] = useState('70');
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const glassSizeMl = settings.glassSizeMl || 250;

  useEffect(() => {
    if (settings.soundEnabled) {
      startWaterFlowSound();
    }
    return () => {
      stopWaterFlowSound();
    };
  }, [settings.soundEnabled, startWaterFlowSound, stopWaterFlowSound]);

  const estimatedGoalMl = useMemo(() => {
    const parsedWeight = weightKgText.trim() ? Number(weightKgText) : null;
    const validWeight =
      parsedWeight !== null && Number.isFinite(parsedWeight) && parsedWeight > 0
        ? parsedWeight
        : null;

    const parsedAge = ageText.trim() ? Number(ageText) : null;
    const validAge =
      parsedAge !== null &&
      Number.isInteger(parsedAge) &&
      parsedAge >= 5 &&
      parsedAge <= 120
        ? parsedAge
        : null;

    const result = calculateHydrationTarget(
      {
        weightKg: validWeight,
        age: validAge,
        sex: null,
        wakeTime,
        bedTime,
      },
      glassSizeMl,
    );
    return result.estimatedMl;
  }, [ageText, bedTime, glassSizeMl, wakeTime, weightKgText]);

  const resumeFlowOnInteraction = () => {
    if (settings.soundEnabled) {
      startWaterFlowSound();
    }
  };

  const handleSave = async () => {
    setError(undefined);
    setSaving(true);
    try {
      const parsedWeight = weightKgText.trim() ? Number(weightKgText) : null;
      const parsedAge = ageText.trim() ? Number(ageText) : null;
      await updateProfile({
        age: parsedAge,
        sex: null,
        heightCm: null,
        weightKg: parsedWeight,
        wakeTime,
        bedTime,
        preferredLanguage: 'en',
      });
      await updateSettings({ dailyWaterGoalMl: estimatedGoalMl });
      stopWaterFlowSound();
      syncHydrationSchedule();
      startIntervalAlarm(1800);
      onComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid profile values.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer
      scrollable={false}
      bottomVisual={<RiverWater fillRemaining minHeight={110} />}>
      <FadeInView delay={30}>
        <View style={styles.hero}>
          <View style={styles.eyebrowRow}>
            <View
              style={[
                styles.eyebrowDot,
                { backgroundColor: theme.colors.primary },
              ]}
            />
            <Text style={[styles.eyebrow, { color: theme.colors.primary }]}>
              DAILY HYDRATION SETUP
            </Text>
          </View>
          <Text
            style={[
              styles.heroSub,
              { color: theme.colors.textSecondary },
            ]}>
            Personalize your sleep window and daily water target
          </Text>
        </View>
      </FadeInView>

      <FadeInView delay={100}>
        <Card>
          <TimePickerField
            label="Wake Time"
            value={wakeTime}
            onChangeText={val => {
              resumeFlowOnInteraction();
              setWakeTime(val);
            }}
          />
          <TimePickerField
            label="Bedtime"
            value={bedTime}
            onChangeText={val => {
              resumeFlowOnInteraction();
              setBedTime(val);
            }}
          />

          <TextField
            label="Age (years)"
            value={ageText}
            onChangeText={val => {
              resumeFlowOnInteraction();
              setAgeText(val);
            }}
            keyboardType="numeric"
            placeholder="28"
          />

          <TextField
            label="Weight (kg)"
            value={weightKgText}
            onChangeText={val => {
              resumeFlowOnInteraction();
              setWeightKgText(val);
            }}
            keyboardType="numeric"
            errorText={error}
          />

          <View style={{ marginTop: theme.spacing.xs }}>
            <Button
              label="Save & Continue"
              onPress={handleSave}
              loading={saving}
            />
          </View>
        </Card>
      </FadeInView>
    </ScreenContainer>
  );
};

export const styles = StyleSheet.create({
  hero: {
    marginTop: 4,
    marginBottom: 12,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eyebrowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  heroSub: {
    fontSize: 13,
    marginTop: 4,
  },
});

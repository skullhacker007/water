import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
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
import type { Sex } from '@domain/model';
import { useProfile, useSettings } from '@hooks';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';

export interface OnboardingScreenProps {
  onComplete?: () => void;
}

const SEX_OPTIONS: { key: Sex; label: string }[] = [
  { key: 'male', label: 'Male' },
  { key: 'female', label: 'Female' },
  { key: 'other', label: 'Other' },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
}) => {
  const theme = useTheme();
  const { updateProfile } = useProfile();
  const { settings, updateSettings } = useSettings();
  const startIntervalAlarm = useAppStore(s => s.startIntervalAlarm);
  const syncHydrationSchedule = useAppStore(s => s.syncHydrationSchedule);

  const [wakeTime, setWakeTime] = useState('09:00');
  const [bedTime, setBedTime] = useState('22:00');
  const [ageText, setAgeText] = useState('28');
  const [sex, setSex] = useState<Sex>('male');
  const [weightKgText, setWeightKgText] = useState('70');
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const glassSizeMl = settings.glassSizeMl || 250;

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
        sex,
        wakeTime,
        bedTime,
      },
      glassSizeMl,
    );
    return result.estimatedMl;
  }, [ageText, bedTime, glassSizeMl, sex, wakeTime, weightKgText]);

  const handleSave = async () => {
    setError(undefined);
    setSaving(true);
    try {
      const parsedWeight = weightKgText.trim() ? Number(weightKgText) : null;
      const parsedAge = ageText.trim() ? Number(ageText) : null;
      await updateProfile({
        age: parsedAge,
        sex,
        heightCm: null,
        weightKg: parsedWeight,
        wakeTime,
        bedTime,
        preferredLanguage: 'en',
      });
      await updateSettings({ dailyWaterGoalMl: estimatedGoalMl });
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
    <ScreenContainer bottomVisual={<RiverWater />}>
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
        </View>
      </FadeInView>

      <FadeInView delay={100}>
        <Card>
          <TimePickerField
            label="Wake Time"
            value={wakeTime}
            onChangeText={setWakeTime}
          />
          <TimePickerField
            label="Bedtime"
            value={bedTime}
            onChangeText={setBedTime}
          />

          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.size.sm,
              fontWeight: theme.typography.weight.semibold,
              marginBottom: theme.spacing.xs,
            }}>
            Sex
          </Text>
          <View style={styles.sexRow}>
            {SEX_OPTIONS.map(option => {
              const active = sex === option.key;
              return (
                <Pressable
                  key={option.key}
                  onPress={() => setSex(option.key)}
                  style={[
                    styles.sexPill,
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
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextField
            label="Age (years)"
            value={ageText}
            onChangeText={setAgeText}
            keyboardType="numeric"
            placeholder="28"
          />

          <TextField
            label="Weight (kg, optional)"
            value={weightKgText}
            onChangeText={setWeightKgText}
            keyboardType="numeric"
            errorText={error}
          />

          <View style={{ marginTop: theme.spacing.sm }}>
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
    marginTop: 8,
    marginBottom: 16,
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
  sexRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  sexPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
});

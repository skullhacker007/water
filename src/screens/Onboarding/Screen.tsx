import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Button,
  Card,
  FadeInView,
  Icon,
  ScreenContainer,
  TextField,
  TimePickerField,
} from '@components';
import { useProfile, useSettings } from '@hooks';
import { useTheme } from '@ui/theme';

export interface OnboardingScreenProps {
  onComplete?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
}) => {
  const theme = useTheme();
  const { updateProfile } = useProfile();
  const { updateSettings } = useSettings();

  const [wakeTime, setWakeTime] = useState('09:00');
  const [bedTime, setBedTime] = useState('22:00');
  const [weightKgText, setWeightKgText] = useState('70');
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const estimatedGoalMl = useMemo(() => {
    const w = Number(weightKgText);
    if (!Number.isFinite(w) || w <= 0) {
      return 2500;
    }
    return Math.round((w * 35) / 50) * 50;
  }, [weightKgText]);

  const handleSave = async () => {
    setError(undefined);
    setSaving(true);
    try {
      const parsedWeight = weightKgText.trim() ? Number(weightKgText) : null;
      await updateProfile({
        age: null,
        sex: null,
        heightCm: null,
        weightKg: parsedWeight,
        wakeTime,
        bedTime,
        preferredLanguage: 'en',
      });
      await updateSettings({ dailyWaterGoalMl: estimatedGoalMl });
      onComplete?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid profile values.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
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

      <FadeInView delay={110}>
        <View
          style={[
            styles.goalBanner,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderLeftColor: theme.colors.primary,
            },
          ]}>
          <View style={styles.goalLeft}>
            <Icon name="water" size={22} color={theme.colors.primary} focused />
            <View>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: 11,
                  fontWeight: theme.typography.weight.bold,
                  letterSpacing: 0.6,
                }}>
                RECOMMENDED DAILY GOAL
              </Text>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: 22,
                  fontWeight: theme.typography.weight.bold,
                  marginTop: 2,
                }}>
                {estimatedGoalMl} ml{' '}
                <Text
                  style={{
                    color: theme.colors.primary,
                    fontSize: 15,
                    fontWeight: theme.typography.weight.semibold,
                  }}>
                  / day
                </Text>
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.glassPill,
              { backgroundColor: theme.colors.primarySoft },
            ]}>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.size.xs,
                fontWeight: theme.typography.weight.bold,
              }}>
              {Math.ceil(estimatedGoalMl / 250)} glasses
            </Text>
          </View>
        </View>
      </FadeInView>

      <FadeInView delay={180}>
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
          <TextField
            label="Weight (kg, optional)"
            value={weightKgText}
            onChangeText={setWeightKgText}
            keyboardType="numeric"
            helperText="Used to estimate your starting daily hydration goal."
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
    marginBottom: 20,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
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
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
    lineHeight: 20,
  },
  goalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderLeftWidth: 4,
    marginBottom: 16,
  },
  goalLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  glassPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
});

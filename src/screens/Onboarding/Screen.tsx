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
import { useProfile } from '@hooks';
import { useTheme } from '@ui/theme';

export interface OnboardingScreenProps {
  onComplete?: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
}) => {
  const theme = useTheme();
  const { updateProfile } = useProfile();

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
          <View
            style={[
              styles.badgeIcon,
              { backgroundColor: theme.colors.primarySoft },
            ]}>
            <Icon name="water" size={28} color={theme.colors.primary} focused />
          </View>
          <Text
            accessibilityRole="header"
            style={[styles.title, { color: theme.colors.textPrimary }]}>
            Welcome to Water
          </Text>
          <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            Personalize your daily hydration schedule in seconds.
          </Text>
        </View>
      </FadeInView>

      <FadeInView delay={110}>
        <View
          style={[
            styles.goalBanner,
            {
              backgroundColor: theme.colors.primarySoft,
              borderColor: theme.colors.primary,
            },
          ]}>
          <View>
            <Text
              style={{
                color: theme.colors.primaryText,
                fontSize: theme.typography.size.xs,
                fontWeight: theme.typography.weight.semibold,
              }}>
              ESTIMATED DAILY GOAL
            </Text>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: 24,
                fontWeight: theme.typography.weight.bold,
                marginTop: 2,
              }}>
              {estimatedGoalMl} ml / day
            </Text>
          </View>
          <View
            style={[
              styles.glassPill,
              { backgroundColor: theme.colors.surface },
            ]}>
            <Text
              style={{
                color: theme.colors.textPrimary,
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
            helperText="Used to tailor your starting daily hydration goal."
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
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  badgeIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  goalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  glassPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
});

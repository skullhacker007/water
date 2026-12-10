import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Button,
  Card,
  Header,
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
      <Header
        title="Welcome to Water"
        subtitle="Offline-first hydration & routine setup"
      />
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
          helperText="Used only to estimate a starting daily hydration goal."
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
    </ScreenContainer>
  );
};

export const styles = StyleSheet.create({});

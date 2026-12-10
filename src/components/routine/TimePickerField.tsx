import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '@ui/theme';

export interface TimePickerFieldProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  errorText?: string;
}

function split24h(hhmm: string): { display12: string; period: 'AM' | 'PM' } {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) {
    return { display12: hhmm, period: 'AM' };
  }
  const h24 = Number(match[1]);
  const m = match[2];
  const period: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    display12: `${String(h12).padStart(2, '0')}:${m}`,
    period,
  };
}

function to24h(display12: string, period: 'AM' | 'PM'): string | null {
  const match = /^(\d{1,2}):([0-5]\d)$/.exec(display12.trim());
  if (!match) {
    return null;
  }
  const h12 = Number(match[1]);
  const m = match[2];
  if (!Number.isInteger(h12) || h12 < 1 || h12 > 12) {
    return null;
  }
  let h24 = h12 % 12;
  if (period === 'PM') {
    h24 += 12;
  }
  return `${String(h24).padStart(2, '0')}:${m}`;
}

export const TimePickerField: React.FC<TimePickerFieldProps> = ({
  label,
  value,
  onChangeText,
  errorText,
}) => {
  const theme = useTheme();
  const initial = split24h(value);
  const [text12, setText12] = useState(initial.display12);
  const [period, setPeriod] = useState<'AM' | 'PM'>(initial.period);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const parsed = split24h(value);
    if (/^([01]?\d|2[0-3]):([0-5]\d)$/.test(value.trim())) {
      setText12(parsed.display12);
      setPeriod(parsed.period);
    }
  }, [value]);

  const handleTextChange = (nextText: string) => {
    setText12(nextText);
    const converted = to24h(nextText, period);
    if (converted) {
      onChangeText(converted);
    }
  };

  const togglePeriod = () => {
    const nextPeriod: 'AM' | 'PM' = period === 'AM' ? 'PM' : 'AM';
    setPeriod(nextPeriod);
    const converted = to24h(text12, nextPeriod);
    if (converted) {
      onChangeText(converted);
    }
  };

  const hasError = Boolean(errorText);
  const borderColor = hasError
    ? theme.colors.danger
    : focused
    ? theme.colors.borderFocus
    : theme.colors.border;

  return (
    <View style={{ marginBottom: theme.spacing.md }}>
      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.size.sm,
          fontWeight: theme.typography.weight.semibold,
          marginBottom: theme.spacing.xs,
        }}>
        {label}
      </Text>

      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: focused
              ? theme.colors.surface
              : theme.colors.surfaceMuted,
            borderColor,
            borderWidth: focused ? 1.5 : 1,
            borderRadius: theme.radius.md,
          },
        ]}>
        <TextInput
          accessibilityLabel={label}
          value={text12}
          onChangeText={handleTextChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="09:00"
          placeholderTextColor={theme.colors.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={5}
          style={[
            styles.input,
            {
              color: theme.colors.textPrimary,
              paddingHorizontal: theme.spacing.md,
              fontSize: theme.typography.size.md,
            },
          ]}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label} ${period}`}
          onPress={togglePeriod}
          style={styles.periodLabelWrap}>
          <Text
            style={{
              color: theme.colors.primary,
              fontSize: theme.typography.size.sm,
              fontWeight: theme.typography.weight.bold,
            }}>
            {period}
          </Text>
        </Pressable>
      </View>

      {hasError ? (
        <Text
          accessibilityRole="alert"
          style={{
            color: theme.colors.danger,
            fontSize: theme.typography.size.xs,
            marginTop: theme.spacing.xs,
            fontWeight: theme.typography.weight.medium,
          }}>
          {errorText}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
  },
  input: {
    flex: 1,
    minHeight: 46,
    paddingVertical: 12,
  },
  periodLabelWrap: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

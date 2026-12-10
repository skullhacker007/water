import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { useTheme } from '@ui/theme';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  errorText?: string;
  helperText?: string;
  accessibilityLabel?: string;
}

export const TextField: React.FC<TextFieldProps> = ({
  label,
  errorText,
  helperText,
  accessibilityLabel,
  onFocus,
  onBlur,
  ...inputProps
}) => {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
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
      <TextInput
        accessibilityLabel={accessibilityLabel ?? label}
        placeholderTextColor={theme.colors.textSecondary}
        onFocus={e => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={e => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            color: theme.colors.textPrimary,
            backgroundColor: focused
              ? theme.colors.surface
              : theme.colors.surfaceMuted,
            borderColor,
            borderWidth: focused ? 1.5 : 1,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: 12,
            fontSize: theme.typography.size.md,
          },
        ]}
        {...inputProps}
      />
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
      ) : helperText ? (
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.size.xs,
            marginTop: theme.spacing.xs,
          }}>
          {helperText}
        </Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    minHeight: 48,
  },
});

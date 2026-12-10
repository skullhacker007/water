import React from 'react';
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
  ...inputProps
}) => {
  const theme = useTheme();
  const hasError = Boolean(errorText);

  return (
    <View style={{ marginBottom: theme.spacing.md }}>
      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: theme.typography.size.sm,
          fontWeight: theme.typography.weight.medium,
          marginBottom: theme.spacing.xs,
        }}>
        {label}
      </Text>
      <TextInput
        accessibilityLabel={accessibilityLabel ?? label}
        placeholderTextColor={theme.colors.textSecondary}
        style={[
          styles.input,
          {
            color: theme.colors.textPrimary,
            backgroundColor: theme.colors.surface,
            borderColor: hasError ? theme.colors.danger : theme.colors.border,
            borderRadius: theme.radius.md,
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.sm,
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
    borderWidth: 1,
    minHeight: 44,
  },
});

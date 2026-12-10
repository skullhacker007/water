import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';

export interface ToastProps {
  message: string;
  variant?: 'info' | 'success' | 'error';
  onDismiss?: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  message,
  variant = 'info',
  onDismiss,
}) => {
  const theme = useTheme();

  const backgroundColor =
    variant === 'success'
      ? theme.colors.success
      : variant === 'error'
      ? theme.colors.danger
      : theme.colors.textPrimary;

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          backgroundColor,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
        },
      ]}>
      <Text
        style={[
          styles.text,
          {
            color: theme.colors.textInverse,
            fontSize: theme.typography.size.sm,
          },
        ]}>
        {message}
      </Text>
      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss notification"
          onPress={onDismiss}>
          <Text
            style={{
              color: theme.colors.textInverse,
              fontSize: theme.typography.size.xs,
              fontWeight: theme.typography.weight.bold,
              marginLeft: theme.spacing.md,
            }}>
            Dismiss
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  text: {
    flex: 1,
  },
});

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@components/common';
import { useTheme } from '@ui/theme';

export interface ErrorViewProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  title = 'Something went wrong',
  message,
  onRetry,
}) => {
  const theme = useTheme();

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.dangerSoft,
          borderRadius: theme.radius.lg,
          padding: theme.spacing.lg,
        },
      ]}>
      <Text
        style={{
          color: theme.colors.danger,
          fontSize: theme.typography.size.md,
          fontWeight: theme.typography.weight.bold,
        }}>
        {title}
      </Text>
      <Text
        style={[
          styles.centered,
          {
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.sm,
            marginTop: theme.spacing.xs,
          },
        ]}>
        {message}
      </Text>
      {onRetry ? (
        <Button
          label="Try Again"
          variant="secondary"
          onPress={onRetry}
          style={{ marginTop: theme.spacing.md }}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  centered: {
    textAlign: 'center',
  },
});

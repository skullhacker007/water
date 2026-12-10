import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          padding: theme.spacing.xl,
          backgroundColor: theme.colors.surfaceMuted,
          borderRadius: theme.radius.lg,
        },
      ]}>
      <Text
        style={[
          styles.centered,
          {
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.md,
            fontWeight: theme.typography.weight.semibold,
          },
        ]}>
        {title}
      </Text>
      {description ? (
        <Text
          style={[
            styles.centered,
            {
              color: theme.colors.textSecondary,
              fontSize: theme.typography.size.sm,
              marginTop: theme.spacing.xs,
            },
          ]}>
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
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

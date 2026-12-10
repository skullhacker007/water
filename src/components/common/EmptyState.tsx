import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';
import { Button } from './Button';
import { Icon } from './Icon';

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
          borderRadius: theme.radius.xl,
          borderWidth: 1,
          borderColor: theme.colors.primarySoft,
        },
      ]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.colors.primarySoft,
            marginBottom: theme.spacing.md,
          },
        ]}>
        <Icon name="water" size={24} color={theme.colors.primary} focused />
      </View>
      <Text
        style={[
          styles.centered,
          {
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.md,
            fontWeight: theme.typography.weight.bold,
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
              lineHeight: 20,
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
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centered: {
    textAlign: 'center',
  },
});

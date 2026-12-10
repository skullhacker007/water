import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
}

export const Badge: React.FC<BadgeProps> = ({ label, tone = 'neutral' }) => {
  const theme = useTheme();

  const backgroundColor =
    tone === 'primary'
      ? theme.colors.primarySoft
      : tone === 'success'
      ? theme.colors.successSoft
      : tone === 'warning'
      ? theme.colors.warningSoft
      : tone === 'danger'
      ? theme.colors.dangerSoft
      : theme.colors.surfaceMuted;

  const textColor =
    tone === 'primary'
      ? theme.colors.primaryText
      : tone === 'success'
      ? theme.colors.success
      : tone === 'warning'
      ? theme.colors.warning
      : tone === 'danger'
      ? theme.colors.danger
      : theme.colors.textSecondary;

  return (
    <View
      accessibilityRole="text"
      style={[
        styles.badge,
        {
          backgroundColor,
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.spacing.sm,
          paddingVertical: theme.spacing.xxs,
        },
      ]}>
      <Text
        style={{
          color: textColor,
          fontSize: theme.typography.size.xs,
          fontWeight: theme.typography.weight.semibold,
        }}>
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
});

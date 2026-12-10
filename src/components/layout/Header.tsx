import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  rightSlot,
}) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          paddingBottom: theme.spacing.sm,
          marginBottom: theme.spacing.lg,
        },
      ]}>
      <View style={styles.titleCol}>
        <Text
          accessibilityRole="header"
          style={{
            color: theme.colors.textPrimary,
            fontFamily: theme.typography.fontFamily.bold,
            fontSize: 28,
            fontWeight: theme.typography.weight.bold,
            letterSpacing: -0.5,
          }}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontSize: theme.typography.size.sm,
              marginTop: 4,
              fontWeight: theme.typography.weight.medium,
            }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightSlot ? <View>{rightSlot}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleCol: {
    flex: 1,
    paddingRight: 12,
  },
});

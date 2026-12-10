import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '@ui/theme';

export interface FooterProps {
  children: React.ReactNode;
}

export const Footer: React.FC<FooterProps> = ({ children }) => {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.footer,
        {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          padding: theme.spacing.md,
        },
      ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    borderTopWidth: 1,
  },
});

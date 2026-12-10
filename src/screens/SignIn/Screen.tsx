import React from 'react';
import { Text, View } from 'react-native';
import { Button, Card, Header, ScreenContainer } from '@components';
import { useAuth } from '@hooks';
import { useTheme } from '@ui/theme';

export interface SignInScreenProps {
  onSkip?: () => void;
}

export const SignInScreen: React.FC<SignInScreenProps> = ({ onSkip }) => {
  const theme = useTheme();
  const { signIn, isLoading } = useAuth();

  return (
    <ScreenContainer>
      <Header
        title="Sign In"
        subtitle="Optional Google Sign-In — local tracking works without it"
      />
      <Card>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.size.sm,
            marginBottom: theme.spacing.lg,
          }}>
          Water is offline-first. Your hydration logs and reminders live on this
          device.
        </Text>
        <View style={{ gap: theme.spacing.sm }}>
          <Button
            label="Continue with Google"
            onPress={signIn}
            loading={isLoading}
          />
          {onSkip ? (
            <Button
              label="Continue Without Signing In"
              variant="ghost"
              onPress={onSkip}
            />
          ) : null}
        </View>
      </Card>
    </ScreenContainer>
  );
};

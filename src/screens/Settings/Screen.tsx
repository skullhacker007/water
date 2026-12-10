import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import {
  Button,
  Card,
  Header,
  ScreenContainer,
  Switch,
} from '@components';
import { useAuth, useSettings } from '@hooks';
import { useTheme } from '@ui/theme';

export interface SettingsScreenProps {
  onOpenSignIn?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  onOpenSignIn,
}) => {
  const theme = useTheme();
  const { settings, refresh, updateSettings } = useSettings();
  const { user, isSignedIn, signOut } = useAuth();

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ScreenContainer>
      <Header title="Settings" subtitle="Local preferences & optional account" />

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Switch
          label="Reminders Enabled"
          value={settings.remindersEnabled}
          onValueChange={val => updateSettings({ remindersEnabled: val })}
        />
        <Switch
          label="Sound"
          value={settings.soundEnabled}
          onValueChange={val => updateSettings({ soundEnabled: val })}
        />
        <Switch
          label="Vibration"
          value={settings.vibrationEnabled}
          onValueChange={val => updateSettings({ vibrationEnabled: val })}
        />
        <Switch
          label="Voice Announcements (TTS)"
          description="Speaks reminder text when enabled"
          value={settings.voiceEnabled}
          onValueChange={val => updateSettings({ voiceEnabled: val })}
        />
      </Card>

      <Card>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.md,
            fontWeight: theme.typography.weight.semibold,
            marginBottom: theme.spacing.xs,
          }}>
          Account (Optional)
        </Text>
        <Text
          style={{
            color: theme.colors.textSecondary,
            fontSize: theme.typography.size.sm,
            marginBottom: theme.spacing.md,
          }}>
          {isSignedIn
            ? `Signed in as ${user?.displayName ?? user?.userId}`
            : 'Using local-only mode. All features work without signing in.'}
        </Text>
        <View style={{ gap: theme.spacing.sm }}>
          {isSignedIn ? (
            <Button label="Sign Out" variant="ghost" onPress={signOut} />
          ) : onOpenSignIn ? (
            <Button
              label="Google Sign-In (Optional)"
              variant="secondary"
              onPress={onOpenSignIn}
            />
          ) : null}
        </View>
      </Card>
    </ScreenContainer>
  );
};

import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  FadeInView,
  Header,
  Icon,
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

  const displayName = user?.displayName ?? user?.userId ?? 'Guest User';
  const initials = displayName
    .split(' ')
    .map((part: string) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <ScreenContainer>
      <FadeInView delay={20}>
        <Header title="Settings" subtitle="Account & notification preferences" />
      </FadeInView>

      <FadeInView delay={80}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={styles.accountRow}>
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: isSignedIn
                    ? theme.colors.primary
                    : theme.colors.primarySoft,
                },
              ]}>
              {isSignedIn ? (
                <Text
                  style={{
                    color: theme.colors.textInverse,
                    fontSize: theme.typography.size.lg,
                    fontWeight: theme.typography.weight.bold,
                  }}>
                  {initials}
                </Text>
              ) : (
                <Icon name="user" size={22} color={theme.colors.primary} focused />
              )}
            </View>
            <View style={styles.accountInfo}>
              <View style={styles.nameRow}>
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.size.md,
                    fontWeight: theme.typography.weight.bold,
                  }}>
                  {isSignedIn ? displayName : 'Local Offline Mode'}
                </Text>
                <Badge
                  label={isSignedIn ? 'Signed In' : 'Guest'}
                  tone={isSignedIn ? 'primary' : 'neutral'}
                />
              </View>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.size.xs,
                  marginTop: 4,
                }}>
                {isSignedIn
                  ? user?.userId.replace(/^local:/, '') ?? 'Authenticated session active'
                  : 'Sign in to personalize your profile across sessions.'}
              </Text>
            </View>
          </View>

          <View style={{ marginTop: theme.spacing.md }}>
            {isSignedIn ? (
              <Button label="Sign Out" variant="ghost" onPress={signOut} />
            ) : onOpenSignIn ? (
              <Button
                label="Sign In / Create Account"
                variant="primary"
                onPress={onOpenSignIn}
              />
            ) : null}
          </View>
        </Card>
      </FadeInView>

      <FadeInView delay={150}>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.lg,
            fontWeight: theme.typography.weight.bold,
            marginBottom: theme.spacing.sm,
          }}>
          Notifications & Alerts
        </Text>

        <Card>
          <Switch
            label="Reminders Enabled"
            description="Receive scheduled hydration alerts"
            value={settings.remindersEnabled}
            onValueChange={val => updateSettings({ remindersEnabled: val })}
          />
          <View
            style={[styles.divider, { backgroundColor: theme.colors.border }]}
          />
          <Switch
            label="Sound"
            value={settings.soundEnabled}
            onValueChange={val => updateSettings({ soundEnabled: val })}
          />
          <View
            style={[styles.divider, { backgroundColor: theme.colors.border }]}
          />
          <Switch
            label="Vibration"
            value={settings.vibrationEnabled}
            onValueChange={val => updateSettings({ vibrationEnabled: val })}
          />
          <View
            style={[styles.divider, { backgroundColor: theme.colors.border }]}
          />
          <Switch
            label="Voice Announcements (TTS)"
            description="Speaks reminder text aloud when enabled"
            value={settings.voiceEnabled}
            onValueChange={val => updateSettings({ voiceEnabled: val })}
          />
        </Card>
      </FadeInView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  accountInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
});

import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Card,
  FadeInView,
  Header,
  Icon,
  ScreenContainer,
  Switch,
} from '@components';
import { useProfile, useSettings } from '@hooks';
import { useTheme } from '@ui/theme';
import { formatTime12h } from '@utils';

const GLASS_SIZE_OPTIONS = [150, 250, 300, 350, 500];

export const SettingsScreen: React.FC = () => {
  const theme = useTheme();
  const { settings, refresh, updateSettings } = useSettings();
  const { profile } = useProfile();

  useEffect(() => {
    refresh();
  }, [refresh]);

  const dailyGoalMl = settings.dailyWaterGoalMl ?? 2500;

  return (
    <ScreenContainer>
      <FadeInView delay={20}>
        <Header title="Settings" subtitle="Hydration goals & preferences" />
      </FadeInView>

      <FadeInView delay={80}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={styles.goalHeader}>
            <View style={styles.goalTitleRow}>
              <View
                style={[
                  styles.iconBox,
                  { backgroundColor: theme.colors.primarySoft },
                ]}>
                <Icon
                  name="water"
                  size={20}
                  color={theme.colors.primary}
                  focused
                />
              </View>
              <View>
                <Text
                  style={{
                    color: theme.colors.textPrimary,
                    fontSize: theme.typography.size.md,
                    fontWeight: theme.typography.weight.bold,
                  }}>
                  Hydration Setup
                </Text>
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontSize: theme.typography.size.xs,
                    marginTop: 2,
                  }}>
                  Daily goal: {dailyGoalMl} ml
                </Text>
              </View>
            </View>
            <Badge label={`${settings.glassSizeMl} ml glass`} tone="primary" />
          </View>

          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.size.sm,
              fontWeight: theme.typography.weight.semibold,
              marginBottom: theme.spacing.xs,
            }}>
            Default Glass Size
          </Text>
          <View style={styles.pillRow}>
            {GLASS_SIZE_OPTIONS.map(size => {
              const active = settings.glassSizeMl === size;
              return (
                <Pressable
                  key={size}
                  onPress={() => updateSettings({ glassSizeMl: size })}
                  style={[
                    styles.sizePill,
                    {
                      backgroundColor: active
                        ? theme.colors.primary
                        : theme.colors.surfaceMuted,
                      borderColor: active
                        ? theme.colors.primary
                        : theme.colors.border,
                    },
                  ]}>
                  <Text
                    style={{
                      color: active
                        ? theme.colors.textInverse
                        : theme.colors.textPrimary,
                      fontSize: theme.typography.size.xs,
                      fontWeight: theme.typography.weight.semibold,
                    }}>
                    {size} ml
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {profile ? (
            <View
              style={[
                styles.scheduleBox,
                {
                  backgroundColor: theme.colors.surfaceMuted,
                  borderColor: theme.colors.primarySoft,
                },
              ]}>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.size.xs,
                  fontWeight: theme.typography.weight.semibold,
                }}>
                Active Hours
              </Text>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.size.sm,
                  fontWeight: theme.typography.weight.bold,
                  marginTop: 2,
                }}>
                {formatTime12h(profile.wakeTime)} – {formatTime12h(profile.bedTime)}
              </Text>
            </View>
          ) : null}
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
          Notifications &amp; Alerts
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
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  goalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sizePill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  scheduleBox: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  divider: {
    height: 1,
    marginVertical: 4,
  },
});

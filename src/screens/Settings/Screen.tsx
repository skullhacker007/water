import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Badge,
  Button,
  Card,
  FadeInView,
  Header,
  Icon,
  ScreenContainer,
  Switch,
  TimePickerField,
} from '@components';
import { calculateHydrationTarget } from '@domain/hydration';
import { useProfile, useSettings } from '@hooks';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';
import { formatLiters, formatTime12h } from '@utils';

const GLASS_SIZE_OPTIONS = [150, 250, 300, 350, 500];
const DAILY_GOAL_OPTIONS = [2000, 2450, 2500, 3000, 3500];

export const SettingsScreen: React.FC = () => {
  const theme = useTheme();
  const { settings, refresh, updateSettings } = useSettings();
  const { profile, updateProfile } = useProfile();
  const syncHydrationSchedule = useAppStore(s => s.syncHydrationSchedule);
  const showToast = useAppStore(s => s.showToast);

  const [wakeTime, setWakeTime] = useState(profile?.wakeTime ?? '09:00');
  const [bedTime, setBedTime] = useState(profile?.bedTime ?? '22:00');
  const [scheduleError, setScheduleError] = useState<string | undefined>();
  const [savingSchedule, setSavingSchedule] = useState(false);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (profile) {
      setWakeTime(profile.wakeTime);
      setBedTime(profile.bedTime);
    }
  }, [profile]);

  const dailyGoalMl = settings.dailyWaterGoalMl ?? 2500;

  const handleSaveHours = async () => {
    setScheduleError(undefined);
    setSavingSchedule(true);
    try {
      await updateProfile({
        age: profile?.age ?? null,
        sex: profile?.sex ?? null,
        heightCm: profile?.heightCm ?? null,
        weightKg: profile?.weightKg ?? null,
        wakeTime,
        bedTime,
        preferredLanguage: profile?.preferredLanguage ?? 'en',
      });
      if (!settings.goalIsManual) {
        const recalculated = calculateHydrationTarget(
          {
            weightKg: profile?.weightKg ?? null,
            age: profile?.age ?? null,
            sex: profile?.sex ?? null,
            wakeTime,
            bedTime,
          },
          settings.glassSizeMl,
        );
        await updateSettings({
          dailyWaterGoalMl: recalculated.estimatedMl,
          goalIsManual: false,
        });
      }
      syncHydrationSchedule();
      showToast('Schedule updated & synced', 'success');
    } catch (err) {
      setScheduleError(
        err instanceof Error ? err.message : 'Invalid wake or bedtime.',
      );
    } finally {
      setSavingSchedule(false);
    }
  };

  return (
    <ScreenContainer>
      <FadeInView delay={20}>
        <Header title="Settings" subtitle="Hydration goals & schedule sync" />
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
                  Synced across Today, Water &amp; Schedule
                </Text>
              </View>
            </View>
            <Badge label={formatLiters(dailyGoalMl)} tone="primary" />
          </View>

          <Text
            style={{
              color: theme.colors.textPrimary,
              fontSize: theme.typography.size.sm,
              fontWeight: theme.typography.weight.semibold,
              marginBottom: theme.spacing.xs,
            }}>
            Daily Water Goal
          </Text>
          <View style={[styles.pillRow, { marginBottom: theme.spacing.md }]}>
            {DAILY_GOAL_OPTIONS.map(goal => {
              const active = dailyGoalMl === goal;
              return (
                <Pressable
                  key={goal}
                  onPress={() =>
                    updateSettings({ dailyWaterGoalMl: goal, goalIsManual: true })
                  }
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
                    {formatLiters(goal)}
                  </Text>
                </Pressable>
              );
            })}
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
        </Card>
      </FadeInView>

      <FadeInView delay={120}>
        <Card style={{ marginBottom: theme.spacing.lg }}>
          <View style={styles.goalHeader}>
            <View>
              <Text
                style={{
                  color: theme.colors.textPrimary,
                  fontSize: theme.typography.size.md,
                  fontWeight: theme.typography.weight.bold,
                }}>
                Active Hours
              </Text>
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.size.xs,
                  marginTop: 2,
                }}>
                {formatTime12h(wakeTime)} – {formatTime12h(bedTime)}
              </Text>
            </View>
          </View>

          <TimePickerField
            label="Wake Time"
            value={wakeTime}
            onChangeText={setWakeTime}
          />
          <TimePickerField
            label="Bedtime"
            value={bedTime}
            onChangeText={setBedTime}
            errorText={scheduleError}
          />
          <Button
            label="Update & Sync Schedule"
            variant="secondary"
            onPress={handleSaveHours}
            loading={savingSchedule}
          />
        </Card>
      </FadeInView>

      <FadeInView delay={160}>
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

      <FadeInView delay={200}>
        <View style={styles.legalFooter}>
          <Text
            style={[
              styles.legalTitle,
              { color: theme.colors.textSecondary },
            ]}>
            AquaFlow v1.0.0 • Dot Phoenix Solutions
          </Text>
          <Text
            style={[
              styles.legalSub,
              { color: theme.colors.textSecondary },
            ]}>
            For general hydration wellness only; not medical advice.
          </Text>
          <Text
            style={[
              styles.legalSub,
              { color: theme.colors.textSecondary },
            ]}>
            Support: info@dotphoenixsolutions.com
          </Text>
        </View>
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
  divider: {
    height: 1,
    marginVertical: 4,
  },
  legalFooter: {
    alignItems: 'center',
    paddingVertical: 18,
    gap: 4,
  },
  legalTitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  legalSub: {
    fontSize: 11,
    textAlign: 'center',
  },
});

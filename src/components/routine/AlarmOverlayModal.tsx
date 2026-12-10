import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Modal as RNModal,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, Icon } from '@components/common';
import { useAlarmSound, useCurrentTime, useDailyTotal } from '@hooks';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';

function getCurrentHHMM(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(
    date.getMinutes(),
  ).padStart(2, '0')}`;
}

/**
 * Watches interval, wake-up, and bedtime alarms and renders a full-attention
 * white & blue modal when an alarm rings.
 */
export const AlarmOverlayModal: React.FC = () => {
  const theme = useTheme();
  const { timeLabel } = useCurrentTime();
  const { glassSizeMl, addWater } = useDailyTotal();
  const { startAlarmSound, stopAlarmSound } = useAlarmSound();

  const intervalAlarmEnabled = useAppStore(s => s.intervalAlarmEnabled);
  const nextAlarmAt = useAppStore(s => s.nextAlarmAt);
  const alarmRinging = useAppStore(s => s.alarmRinging);
  const activeAlarmKind = useAppStore(s => s.activeAlarmKind);
  const wakeAlarmEnabled = useAppStore(s => s.wakeAlarmEnabled);
  const bedtimeAlarmEnabled = useAppStore(s => s.bedtimeAlarmEnabled);
  const profile = useAppStore(s => s.profile);
  const settings = useAppStore(s => s.settings);
  const triggerAlarmNow = useAppStore(s => s.triggerAlarmNow);
  const dismissAlarm = useAppStore(s => s.dismissAlarm);
  const syncHydrationSchedule = useAppStore(s => s.syncHydrationSchedule);
  const showToast = useAppStore(s => s.showToast);

  const pulse = useRef(new Animated.Value(1)).current;
  const lastTriggeredMinuteRef = useRef<string>('');

  // Watch interval timer AND wake/bedtime clock triggers
  useEffect(() => {
    if (alarmRinging) {
      return;
    }

    const wakeTime = profile?.wakeTime ?? '09:00';
    const bedTime = profile?.bedTime ?? '22:00';

    const check = () => {
      const now = new Date();
      if (
        intervalAlarmEnabled &&
        nextAlarmAt !== null &&
        now.getTime() >= nextAlarmAt
      ) {
        triggerAlarmNow('hydration');
        return;
      }

      const hhmm = getCurrentHHMM(now);
      const dayKey = `${now.toDateString()}-${hhmm}`;
      if (lastTriggeredMinuteRef.current === dayKey) {
        return;
      }

      if (wakeAlarmEnabled && hhmm === wakeTime) {
        lastTriggeredMinuteRef.current = dayKey;
        triggerAlarmNow('wake');
      } else if (bedtimeAlarmEnabled && hhmm === bedTime) {
        lastTriggeredMinuteRef.current = dayKey;
        triggerAlarmNow('bedtime');
      }
    };

    check();
    const id = setInterval(check, 500);
    return () => clearInterval(id);
  }, [
    alarmRinging,
    bedtimeAlarmEnabled,
    intervalAlarmEnabled,
    nextAlarmAt,
    profile?.bedTime,
    profile?.wakeTime,
    triggerAlarmNow,
    wakeAlarmEnabled,
  ]);

  // Play chime/vibration and pulse icon while ringing
  useEffect(() => {
    if (!alarmRinging) {
      stopAlarmSound();
      pulse.setValue(1);
      return;
    }

    startAlarmSound({
      soundEnabled: settings.soundEnabled,
      vibrationEnabled: settings.vibrationEnabled,
    });

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.14,
          duration: 500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();

    return () => {
      loop.stop();
      stopAlarmSound();
    };
  }, [
    alarmRinging,
    pulse,
    settings.soundEnabled,
    settings.vibrationEnabled,
    startAlarmSound,
    stopAlarmSound,
  ]);

  const handleTurnOffAndDrink = async () => {
    stopAlarmSound();
    await addWater(glassSizeMl);
    dismissAlarm(activeAlarmKind === 'hydration');
    showToast(`Alarm turned off — logged ${glassSizeMl} ml`, 'success');
  };

  const handleTurnOffOnly = () => {
    stopAlarmSound();
    dismissAlarm(activeAlarmKind === 'hydration');
    if (activeAlarmKind === 'hydration') {
      syncHydrationSchedule();
      showToast('Reminder dismissed — schedule synced', 'info');
    } else {
      showToast(
        activeAlarmKind === 'wake'
          ? 'Wake-up alert dismissed'
          : 'Bedtime alert dismissed',
        'info',
      );
    }
  };

  if (!alarmRinging) {
    return null;
  }

  const isAlertOnly =
    activeAlarmKind === 'wake' || activeAlarmKind === 'bedtime';

  const title =
    activeAlarmKind === 'wake'
      ? 'Good Morning — Wake-Up Alert'
      : activeAlarmKind === 'bedtime'
      ? 'Bedtime Alert — Time to Sleep'
      : 'Time to Drink Water!';

  const subtitle =
    activeAlarmKind === 'wake'
      ? 'Your scheduled wake-up alert (routine only). Have a great day ahead!'
      : activeAlarmKind === 'bedtime'
      ? 'Your scheduled bedtime alert (sleep only). Wind down and get restful sleep.'
      : 'Your hydration interval alarm is ringing. Log a glass to stay on track or dismiss to sync remaining slots.';

  const drinkButtonLabel = `Turn Off & Drink (+${glassSizeMl} ml)`;

  return (
    <RNModal
      visible={alarmRinging}
      transparent
      animationType="fade"
      onRequestClose={handleTurnOffOnly}>
      <View
        style={[
          styles.backdrop,
          { backgroundColor: theme.colors.overlay, padding: theme.spacing.lg },
        ]}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primarySoft,
              shadowColor: theme.colors.primary,
            },
          ]}>
          <Animated.View
            style={[
              styles.iconCircle,
              {
                backgroundColor: theme.colors.primary,
                shadowColor: theme.colors.primary,
                transform: [{ scale: pulse }],
              },
            ]}>
            <Icon
              name={activeAlarmKind === 'hydration' ? 'bell' : 'routine'}
              size={32}
              color={theme.colors.textInverse}
              focused
            />
          </Animated.View>

          <View
            style={[
              styles.timePill,
              { backgroundColor: theme.colors.primarySoft },
            ]}>
            <Text
              style={{
                color: theme.colors.primary,
                fontSize: theme.typography.size.xs,
                fontWeight: theme.typography.weight.bold,
              }}>
              {timeLabel}
            </Text>
          </View>

          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            {title}
          </Text>
          <Text
            style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
            {subtitle}
          </Text>

          <View style={styles.actions}>
            {isAlertOnly ? (
              <Button
                label={
                  activeAlarmKind === 'wake'
                    ? 'Dismiss Wake-Up Alert'
                    : 'Dismiss Bedtime Alert'
                }
                leftIcon={
                  <Icon
                    name="routine"
                    size={18}
                    color={theme.colors.textInverse}
                    focused
                  />
                }
                onPress={handleTurnOffOnly}
                testID="alarm-turn-off-only"
              />
            ) : (
              <>
                <Button
                  label={drinkButtonLabel}
                  leftIcon={
                    <Icon
                      name="water"
                      size={18}
                      color={theme.colors.textInverse}
                      focused
                    />
                  }
                  onPress={handleTurnOffAndDrink}
                  testID="alarm-turn-off-drink"
                />
                <Button
                  label="Dismiss & Sync Schedule"
                  variant="ghost"
                  onPress={handleTurnOffOnly}
                  testID="alarm-turn-off-only"
                />
              </>
            )}
          </View>
        </View>
      </View>
    </RNModal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    borderWidth: 1.5,
    padding: 24,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.2,
    shadowRadius: 28,
    elevation: 12,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  timePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 22,
  },
  actions: {
    width: '100%',
    gap: 10,
  },
});

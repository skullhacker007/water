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
import { useCurrentTime, useDailyTotal } from '@hooks';
import { startAlarmSound, stopAlarmSound } from '@platform/alarms/alarmSound';
import { useAppStore } from '@store';
import { useTheme } from '@ui/theme';

/**
 * Watches the interval alarm timer and renders a full-attention white & blue
 * modal when it is time to drink water.
 */
export const AlarmOverlayModal: React.FC = () => {
  const theme = useTheme();
  const { timeLabel } = useCurrentTime();
  const { glassSizeMl, addWater } = useDailyTotal();

  const intervalAlarmEnabled = useAppStore(s => s.intervalAlarmEnabled);
  const nextAlarmAt = useAppStore(s => s.nextAlarmAt);
  const alarmRinging = useAppStore(s => s.alarmRinging);
  const settings = useAppStore(s => s.settings);
  const triggerAlarmNow = useAppStore(s => s.triggerAlarmNow);
  const dismissAlarm = useAppStore(s => s.dismissAlarm);
  const showToast = useAppStore(s => s.showToast);

  const pulse = useRef(new Animated.Value(1)).current;

  // Watch the interval timer
  useEffect(() => {
    if (!intervalAlarmEnabled || nextAlarmAt === null || alarmRinging) {
      return;
    }
    const check = () => {
      if (Date.now() >= nextAlarmAt) {
        triggerAlarmNow();
      }
    };
    check();
    const id = setInterval(check, 500);
    return () => clearInterval(id);
  }, [alarmRinging, intervalAlarmEnabled, nextAlarmAt, triggerAlarmNow]);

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
  }, [alarmRinging, pulse, settings.soundEnabled, settings.vibrationEnabled]);

  const handleTurnOffAndDrink = async () => {
    stopAlarmSound();
    await addWater(glassSizeMl);
    dismissAlarm(true);
    showToast(`Alarm turned off — logged ${glassSizeMl} ml`, 'success');
  };

  const handleTurnOffOnly = () => {
    stopAlarmSound();
    dismissAlarm(true);
    showToast('Alarm turned off', 'info');
  };

  if (!alarmRinging) {
    return null;
  }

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
            <Icon name="bell" size={32} color={theme.colors.textInverse} focused />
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

          <Text
            style={[
              styles.title,
              { color: theme.colors.textPrimary },
            ]}>
            Time to Drink Water!
          </Text>
          <Text
            style={[
              styles.subtitle,
              { color: theme.colors.textSecondary },
            ]}>
            Your hydration interval alarm is ringing. Log a glass to stay on
            track and turn off the alarm.
          </Text>

          <View style={styles.actions}>
            <Button
              label={`Turn Off & Drink (+${glassSizeMl} ml)`}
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
              label="Turn Off Alarm"
              variant="ghost"
              onPress={handleTurnOffOnly}
              testID="alarm-turn-off-only"
            />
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

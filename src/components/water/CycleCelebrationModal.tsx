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
import { computeGlassesConsumed, computeGoalGlasses } from '@domain/hydration';
import { useAppStore } from '@store';
import { useResponsive } from '@ui/responsive';
import { useTheme } from '@ui/theme';
import { formatLiters } from '@utils';

interface ParticleSpec {
  id: string;
  dx: number;
  dy: number;
  size: number;
  color: string;
}

const PARTICLES: ParticleSpec[] = [
  { id: 'p1', dx: -92, dy: -74, size: 10, color: '#38BDF8' },
  { id: 'p2', dx: 88, dy: -82, size: 9, color: '#10B981' },
  { id: 'p3', dx: -112, dy: -16, size: 8, color: '#FBBF24' },
  { id: 'p4', dx: 108, dy: -12, size: 10, color: '#3B82F6' },
  { id: 'p5', dx: -68, dy: 58, size: 8, color: '#2DD4BF' },
  { id: 'p6', dx: 74, dy: 54, size: 9, color: '#FB923C' },
  { id: 'p7', dx: 0, dy: -102, size: 11, color: '#0EA5E9' },
];

/**
 * Celebratory modal shown automatically when the user completes their
 * daily hydration cycle (reaches 100% of dailyWaterGoalMl).
 */
export const CycleCelebrationModal: React.FC = React.memo(() => {
  const theme = useTheme();
  const { isCompact } = useResponsive();
  const visible = useAppStore(s => s.celebrationVisible);
  const todayTotalMl = useAppStore(s => s.todayTotalMl);
  const settings = useAppStore(s => s.settings);
  const dismissCelebration = useAppStore(s => s.dismissCelebration);

  const scaleAnim = useRef(new Animated.Value(0.84)).current;
  const burstAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      scaleAnim.setValue(0.84);
      burstAnim.setValue(0);
      return;
    }

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 14,
        bounciness: 8,
        useNativeDriver: true,
      }),
      Animated.timing(burstAnim, {
        toValue: 1,
        duration: 950,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [burstAnim, scaleAnim, visible]);

  if (!visible) {
    return null;
  }

  const dailyGoalMl = settings.dailyWaterGoalMl ?? 2500;
  const glassSizeMl = settings.glassSizeMl || 250;
  const consumedGlasses = computeGlassesConsumed(todayTotalMl, glassSizeMl);
  const goalGlasses = computeGoalGlasses(dailyGoalMl, glassSizeMl);

  const particleOpacity = burstAnim.interpolate({
    inputRange: [0, 0.25, 0.85, 1],
    outputRange: [0, 1, 0.9, 0.25],
  });

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={dismissCelebration}>
      <View
        testID="cycle-celebration-modal"
        style={[styles.backdrop, { backgroundColor: theme.colors.overlay }]}>
        <Animated.View
          style={[
            styles.card,
            isCompact && styles.cardCompact,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primarySoft,
              transform: [{ scale: scaleAnim }],
            },
          ]}>
          {/* Bursting confetti & water droplets */}
          <View style={styles.badgeStage}>
            {PARTICLES.map(p => {
              const tx = burstAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, p.dx],
              });
              const ty = burstAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0, p.dy],
              });
              return (
                <Animated.View
                  key={p.id}
                  pointerEvents="none"
                  style={[
                    styles.particle,
                    {
                      width: p.size,
                      height: p.size,
                      borderRadius: p.size / 2,
                      backgroundColor: p.color,
                      opacity: particleOpacity,
                      transform: [{ translateX: tx }, { translateY: ty }],
                    },
                  ]}
                />
              );
            })}

            <View
              style={[
                styles.outerRing,
                { backgroundColor: theme.colors.successSoft },
              ]}>
              <View
                style={[
                  styles.innerCircle,
                  { backgroundColor: theme.colors.success },
                ]}>
                <Icon
                  name="check"
                  size={34}
                  color={theme.colors.textInverse}
                  focused
                />
              </View>
            </View>
          </View>

          <Text
            style={[
              styles.eyebrow,
              { color: theme.colors.success },
            ]}>
            DAILY CYCLE COMPLETE
          </Text>
          <Text
            style={[
              styles.title,
              { color: theme.colors.textPrimary },
            ]}>
            Hydration Goal Achieved!
          </Text>
          <Text
            style={[
              styles.subtitle,
              { color: theme.colors.textSecondary },
            ]}>
            You completed your daily water cycle. Great consistency for your
            energy and focus today!
          </Text>

          <View
            style={[
              styles.statsRow,
              {
                backgroundColor: theme.colors.surfaceMuted,
                borderColor: theme.colors.border,
              },
            ]}>
            <View style={styles.statItem}>
              <Text
                style={[
                  styles.statValue,
                  { color: theme.colors.primary },
                ]}>
                {formatLiters(todayTotalMl)}
              </Text>
              <Text
                style={[
                  styles.statLabel,
                  { color: theme.colors.textSecondary },
                ]}>
                Total Logged
              </Text>
            </View>
            <View
              style={[
                styles.statDivider,
                { backgroundColor: theme.colors.border },
              ]}
            />
            <View style={styles.statItem}>
              <Text
                style={[
                  styles.statValue,
                  { color: theme.colors.success },
                ]}>
                {consumedGlasses}/{goalGlasses}
              </Text>
              <Text
                style={[
                  styles.statLabel,
                  { color: theme.colors.textSecondary },
                ]}>
                Glasses Done
              </Text>
            </View>
          </View>

          <View style={styles.btnWrap}>
            <Button
              label="Awesome, Continue"
              onPress={dismissCelebration}
              testID="celebration-dismiss-btn"
            />
          </View>
        </Animated.View>
      </View>
    </RNModal>
  );
});

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
  },
  cardCompact: {
    padding: 18,
  },
  badgeStage: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  particle: {
    position: 'absolute',
  },
  outerRing: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 18,
  },
  statsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  btnWrap: {
    width: '100%',
  },
});

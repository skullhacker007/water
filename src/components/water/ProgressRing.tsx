import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';

export interface ProgressRingProps {
  /** Progress value between 0 and 1. */
  progress: number;
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  subLabel?: string;
}

/**
 * Smoothly animated View-based progress ring using rotated half-circle masks.
 */
export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 164,
  strokeWidth = 14,
  centerLabel,
  subLabel = 'of daily goal',
}) => {
  const theme = useTheme();
  const clamped = Math.min(
    1,
    Math.max(0, Number.isFinite(progress) ? progress : 0),
  );
  const percent = Math.round(clamped * 100);
  const halfSize = size / 2;

  const animProgress = useRef(new Animated.Value(clamped)).current;

  useEffect(() => {
    Animated.timing(animProgress, {
      toValue: clamped,
      duration: 550,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [animProgress, clamped]);

  const firstHalfRotate = animProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-135deg', '45deg', '45deg'],
  });

  const secondHalfRotate = animProgress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-135deg', '-135deg', '45deg'],
  });

  const secondHalfOpacity = animProgress.interpolate({
    inputRange: [0, 0.499, 0.5, 1],
    outputRange: [0, 0, 1, 1],
  });

  const innerSize = size - strokeWidth * 2;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[
        styles.wrapper,
        {
          width: size,
          height: size,
          borderRadius: halfSize,
          backgroundColor: theme.colors.primarySoft,
        },
      ]}>
      {/* Right half */}
      <View
        style={[
          styles.halfContainer,
          { width: halfSize, height: size, left: halfSize },
        ]}>
        <Animated.View
          style={[
            styles.halfCircle,
            {
              width: size,
              height: size,
              borderRadius: halfSize,
              borderWidth: strokeWidth,
              borderTopColor: theme.colors.primary,
              borderRightColor: theme.colors.primary,
              borderBottomColor: 'transparent',
              borderLeftColor: 'transparent',
              left: -halfSize,
              transform: [{ rotate: firstHalfRotate }],
            },
          ]}
        />
      </View>

      {/* Left half */}
      <Animated.View
        style={[
          styles.halfContainer,
          styles.leftZero,
          { width: halfSize, height: size, opacity: secondHalfOpacity },
        ]}>
        <Animated.View
          style={[
            styles.halfCircle,
            styles.leftZero,
            {
              width: size,
              height: size,
              borderRadius: halfSize,
              borderWidth: strokeWidth,
              borderBottomColor: theme.colors.primary,
              borderLeftColor: theme.colors.primary,
              borderTopColor: 'transparent',
              borderRightColor: 'transparent',
              transform: [{ rotate: secondHalfRotate }],
            },
          ]}
        />
      </Animated.View>

      {/* Inner cutout */}
      <View
        style={[
          styles.inner,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            backgroundColor: theme.colors.surface,
          },
        ]}>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: Math.round(size * 0.2),
            fontWeight: theme.typography.weight.bold,
            letterSpacing: -0.5,
          }}>
          {centerLabel ?? `${percent}%`}
        </Text>
        <Text
          style={{
            color: theme.colors.primary,
            fontSize: theme.typography.size.xs,
            fontWeight: theme.typography.weight.semibold,
            marginTop: 2,
          }}>
          {subLabel}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  halfContainer: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
  },
  halfCircle: {
    position: 'absolute',
    top: 0,
  },
  leftZero: {
    left: 0,
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

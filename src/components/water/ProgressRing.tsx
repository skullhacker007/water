import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@ui/theme';

export interface ProgressRingProps {
  /** Progress value between 0 and 1. */
  progress: number;
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
}

/**
 * Pure View-based progress ring using rotated half-circle masks.
 */
export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress,
  size = 140,
  strokeWidth = 12,
  centerLabel,
}) => {
  const theme = useTheme();
  const clamped = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const percent = Math.round(clamped * 100);
  const halfSize = size / 2;

  const firstHalfDeg = clamped <= 0.5 ? clamped * 360 : 180;
  const secondHalfDeg = clamped > 0.5 ? (clamped - 0.5) * 360 : 0;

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
          backgroundColor: theme.colors.surfaceMuted,
        },
      ]}>
      {/* Right half */}
      <View
        style={[
          styles.halfContainer,
          { width: halfSize, height: size, left: halfSize },
        ]}>
        <View
          style={[
            styles.halfCircle,
            {
              width: size,
              height: size,
              borderRadius: halfSize,
              borderWidth: strokeWidth,
              borderColor: theme.colors.primary,
              left: -halfSize,
              transform: [{ rotate: `${firstHalfDeg}deg` }],
            },
          ]}
        />
      </View>

      {/* Left half */}
      {clamped > 0.5 ? (
        <View
          style={[
            styles.halfContainer,
            styles.leftZero,
            { width: halfSize, height: size },
          ]}>
          <View
            style={[
              styles.halfCircle,
              styles.leftZero,
              {
                width: size,
                height: size,
                borderRadius: halfSize,
                borderWidth: strokeWidth,
                borderColor: theme.colors.primary,
                transform: [{ rotate: `${secondHalfDeg}deg` }],
              },
            ]}
          />
        </View>
      ) : null}

      {/* Inner cutout */}
      <View
        style={[
          styles.inner,
          {
            width: size - strokeWidth * 2,
            height: size - strokeWidth * 2,
            borderRadius: (size - strokeWidth * 2) / 2,
            backgroundColor: theme.colors.surface,
          },
        ]}>
        <Text
          style={{
            color: theme.colors.textPrimary,
            fontSize: theme.typography.size.xl,
            fontWeight: theme.typography.weight.bold,
          }}>
          {centerLabel ?? `${percent}%`}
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

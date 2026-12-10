import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '@ui/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  accessibilityLabel?: string;
  style?: ViewStyle;
  testID?: string;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  leftIcon,
  accessibilityLabel,
  style,
  testID,
}) => {
  const theme = useTheme();
  const isDisabled = disabled || loading;
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 28,
      bounciness: 4,
    }).start();
  };

  const backgroundColor =
    variant === 'primary'
      ? theme.colors.primary
      : variant === 'secondary'
      ? theme.colors.primarySoft
      : theme.colors.surface;

  const textColor =
    variant === 'primary'
      ? theme.colors.textInverse
      : variant === 'secondary'
      ? theme.colors.primaryText
      : theme.colors.textPrimary;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        disabled={isDisabled}
        onPress={onPress}
        onPressIn={() => !isDisabled && animateTo(0.97)}
        onPressOut={() => animateTo(1)}
        style={({ pressed }) => [
          styles.base,
          variant === 'primary' && styles.primaryShadow,
          {
            backgroundColor:
              pressed && variant === 'primary'
                ? theme.colors.primaryPressed
                : backgroundColor,
            borderRadius: theme.radius.lg,
            paddingVertical: 14,
            paddingHorizontal: theme.spacing.lg,
            opacity: isDisabled ? 0.5 : pressed ? 0.92 : 1,
            borderColor:
              variant === 'ghost' ? theme.colors.border : 'transparent',
            borderWidth: variant === 'ghost' ? 1.5 : 0,
            shadowColor: theme.colors.primary,
          },
        ]}>
        {loading ? (
          <ActivityIndicator size="small" color={textColor} />
        ) : (
          <View style={styles.content}>
            {leftIcon ? <View style={styles.icon}>{leftIcon}</View> : null}
            <Text
              numberOfLines={1}
              style={{
                color: textColor,
                fontSize: theme.typography.size.md,
                fontWeight: theme.typography.weight.semibold,
                letterSpacing: 0.2,
              }}>
              {label}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  primaryShadow: {
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
});

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon } from '@components/common';
import { useTheme } from '@ui/theme';

export const SplashScreen: React.FC = () => {
  const theme = useTheme();
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const rippleScale = useRef(new Animated.Value(0.9)).current;
  const rippleOpacity = useRef(new Animated.Value(0.55)).current;
  const barProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        speed: 12,
        bounciness: 8,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(barProgress, {
        toValue: 1,
        duration: 1200,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }),
    ]);

    const ripple = Animated.loop(
      Animated.parallel([
        Animated.timing(rippleScale, {
          toValue: 1.55,
          duration: 1300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(rippleOpacity, {
          toValue: 0,
          duration: 1300,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    entrance.start();
    ripple.start();

    return () => {
      entrance.stop();
      ripple.stop();
    };
  }, [barProgress, logoOpacity, logoScale, rippleOpacity, rippleScale]);

  const barWidth = barProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['10%', '100%'],
  });

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.center}>
        <View style={styles.emblemWrap}>
          <Animated.View
            style={[
              styles.ripple,
              {
                borderColor: theme.colors.primary,
                backgroundColor: theme.colors.primarySoft,
                opacity: rippleOpacity,
                transform: [{ scale: rippleScale }],
              },
            ]}
          />
          <Animated.View
            style={[
              styles.logoCircle,
              {
                backgroundColor: theme.colors.primary,
                shadowColor: theme.colors.primary,
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              },
            ]}>
            <Icon name="water" size={44} color={theme.colors.textInverse} focused />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.textBlock,
            { opacity: logoOpacity, transform: [{ scale: logoScale }] },
          ]}>
          <Text
            style={[
              styles.title,
              { color: theme.colors.textPrimary },
            ]}>
            Water
          </Text>
          <Text
            style={[
              styles.subtitle,
              { color: theme.colors.primary },
            ]}>
            Smart Hydration & Routine
          </Text>
        </Animated.View>
      </View>

      <View style={styles.footer}>
        <View
          style={[
            styles.track,
            { backgroundColor: theme.colors.primarySoft },
          ]}>
          <Animated.View
            style={[
              styles.fill,
              {
                backgroundColor: theme.colors.primary,
                width: barWidth,
              },
            ]}
          />
        </View>
        <Text
          style={[
            styles.loadingLabel,
            { color: theme.colors.textSecondary },
          ]}>
          Preparing your hydration workspace...
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingVertical: 40,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemWrap: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  ripple: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 2,
  },
  logoCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 8,
  },
  textBlock: {
    alignItems: 'center',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 6,
    letterSpacing: 0.2,
  },
  footer: {
    alignItems: 'center',
    width: '100%',
    maxWidth: 260,
    alignSelf: 'center',
  },
  track: {
    width: '100%',
    height: 5,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 12,
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  loadingLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});

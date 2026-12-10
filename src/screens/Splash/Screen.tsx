import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  playSplashWaterSound,
  stopSplashWaterSound,
} from '@platform/alarms/alarmSound';
import { useTheme } from '@ui/theme';

export const SplashScreen: React.FC = () => {
  const theme = useTheme();

  const fillLevel = useRef(new Animated.Value(0)).current;
  const waveShift = useRef(new Animated.Value(0)).current;
  const glassScale = useRef(new Animated.Value(0.88)).current;
  const glassOpacity = useRef(new Animated.Value(0)).current;
  const bubble1 = useRef(new Animated.Value(0)).current;
  const bubble2 = useRef(new Animated.Value(0)).current;
  const bubble3 = useRef(new Animated.Value(0)).current;
  const textSlide = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.spring(glassScale, {
        toValue: 1,
        speed: 12,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.timing(glassOpacity, {
        toValue: 1,
        duration: 380,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(fillLevel, {
        toValue: 1,
        duration: 2500,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(textSlide, {
        toValue: 0,
        duration: 460,
        delay: 140,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    const waveLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(waveShift, {
          toValue: 1,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(waveShift, {
          toValue: 0,
          duration: 750,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const makeBubble = (val: Animated.Value, duration: number, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, {
            toValue: 1,
            duration,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      );

    const b1 = makeBubble(bubble1, 1050, 220);
    const b2 = makeBubble(bubble2, 1250, 480);
    const b3 = makeBubble(bubble3, 950, 720);

    entrance.start();
    waveLoop.start();
    b1.start();
    b2.start();
    b3.start();
    playSplashWaterSound();

    return () => {
      entrance.stop();
      waveLoop.stop();
      b1.stop();
      b2.stop();
      b3.stop();
      stopSplashWaterSound();
    };
  }, [
    bubble1,
    bubble2,
    bubble3,
    fillLevel,
    glassOpacity,
    glassScale,
    textSlide,
    waveShift,
  ]);

  const waterHeight = fillLevel.interpolate({
    inputRange: [0, 1],
    outputRange: ['6%', '80%'],
  });

  const waveTranslateX = waveShift.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 10],
  });

  const waveRotate = waveShift.interpolate({
    inputRange: [0, 1],
    outputRange: ['-2.5deg', '2.5deg'],
  });

  const bubble1Y = bubble1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -72],
  });
  const bubble1Opacity = bubble1.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [0, 0.85, 0.7, 0],
  });

  const bubble2Y = bubble2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -80],
  });
  const bubble2Opacity = bubble2.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [0, 0.75, 0.6, 0],
  });

  const bubble3Y = bubble3.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -60],
  });
  const bubble3Opacity = bubble3.interpolate({
    inputRange: [0, 0.2, 0.8, 1],
    outputRange: [0, 0.9, 0.7, 0],
  });

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.center}>
        <Animated.View
          style={[
            styles.glassOuter,
            {
              borderColor: theme.colors.primary,
              backgroundColor: theme.colors.background,
              opacity: glassOpacity,
              transform: [{ scale: glassScale }],
            },
          ]}>
          {/* Rising Water Body */}
          <Animated.View
            style={[
              styles.waterFill,
              {
                backgroundColor: theme.colors.primary,
                height: waterHeight,
              },
            ]}>
            {/* Animated Wave Crest */}
            <Animated.View
              style={[
                styles.waveCrest,
                {
                  backgroundColor: '#3B82F6',
                  transform: [
                    { translateX: waveTranslateX },
                    { rotate: waveRotate },
                  ],
                },
              ]}
            />

            {/* Rising Bubbles */}
            <Animated.View
              style={[
                styles.bubble,
                styles.bubblePos1,
                {
                  opacity: bubble1Opacity,
                  transform: [{ translateY: bubble1Y }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.bubbleSmall,
                styles.bubblePos2,
                {
                  opacity: bubble2Opacity,
                  transform: [{ translateY: bubble2Y }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.bubble,
                styles.bubblePos3,
                {
                  opacity: bubble3Opacity,
                  transform: [{ translateY: bubble3Y }],
                },
              ]}
            />
          </Animated.View>

          {/* Crisp Glass Reflection */}
          <View style={styles.glassReflection} />
        </Animated.View>

        <Animated.View
          style={[
            styles.textBlock,
            {
              opacity: glassOpacity,
              transform: [{ translateY: textSlide }],
            },
          ]}>
          <Text
            style={[
              styles.title,
              {
                color: theme.colors.textPrimary,
                fontFamily: theme.typography.fontFamily.extrabold,
              },
            ]}>
            AquaFlow
          </Text>
          <Text
            style={[
              styles.subtitle,
              {
                color: theme.colors.textSecondary,
                fontFamily: theme.typography.fontFamily.medium,
              },
            ]}>
            Stay hydrated —{' '}
            <Text style={{ color: theme.colors.primary }}>
              flowing with your day
            </Text>
          </Text>
        </Animated.View>
      </View>

      <Animated.View style={[styles.footer, { opacity: glassOpacity }]}>
        <Text
          style={[
            styles.developedBy,
            {
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.fontFamily.regular,
            },
          ]}>
          Developed by{' '}
          <Text
            style={{
              color: theme.colors.textPrimary,
              fontFamily: theme.typography.fontFamily.bold,
              fontWeight: '700',
            }}>
            Dot Phoenix Solutions
          </Text>
        </Text>
      </Animated.View>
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
  glassOuter: {
    width: 88,
    height: 124,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    borderWidth: 2.5,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginBottom: 24,
  },
  waterFill: {
    width: '100%',
    overflow: 'visible',
  },
  waveCrest: {
    position: 'absolute',
    top: -7,
    left: -18,
    right: -18,
    height: 14,
    borderRadius: 12,
    opacity: 0.7,
  },
  bubble: {
    position: 'absolute',
    bottom: 8,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
  },
  bubbleSmall: {
    position: 'absolute',
    bottom: 6,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
  },
  bubblePos1: {
    left: 18,
  },
  bubblePos2: {
    left: 42,
  },
  bubblePos3: {
    right: 16,
  },
  glassReflection: {
    position: 'absolute',
    top: 12,
    bottom: 16,
    left: 10,
    width: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  textBlock: {
    alignItems: 'center',
  },
  title: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    marginTop: 6,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    width: '100%',
    alignSelf: 'center',
  },
  developedBy: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
});

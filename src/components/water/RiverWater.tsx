import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { useResponsive } from '@ui/responsive';
import { useTheme } from '@ui/theme';

export interface RiverWaterProps {
  /** Minimum height of the river area when visible on mid and large screens. */
  minHeight?: number;
  /** Stretch to fill remaining vertical space without causing scroll. */
  fillRemaining?: boolean;
}

type FishSpecies = 'clownfish' | 'tang' | 'koi' | 'angelfish';

interface FishSpec {
  id: string;
  species: FishSpecies;
  bodyColor: string;
  accentColor: string;
  bellyColor: string;
  finColor: string;
  size: number;
  topPercent: number;
  durationMs: number;
  delayMs: number;
  direction: 'ltr' | 'rtl';
  bobAmplitude: number;
  depthOpacity: number;
}

const FISH_SPECS: FishSpec[] = [
  {
    id: 'clown-1',
    species: 'clownfish',
    bodyColor: '#F97316',
    accentColor: '#FFF7ED',
    bellyColor: '#FFEDD5',
    finColor: '#FB923C',
    size: 1.06,
    topPercent: 31,
    durationMs: 17500,
    delayMs: 0,
    direction: 'ltr',
    bobAmplitude: 4,
    depthOpacity: 0.96,
  },
  {
    id: 'tang-2',
    species: 'tang',
    bodyColor: '#0284C7',
    accentColor: '#0F172A',
    bellyColor: '#38BDF8',
    finColor: '#FACC15',
    size: 0.98,
    topPercent: 50,
    durationMs: 20000,
    delayMs: 2000,
    direction: 'rtl',
    bobAmplitude: 5,
    depthOpacity: 0.94,
  },
  {
    id: 'koi-3',
    species: 'koi',
    bodyColor: '#F59E0B',
    accentColor: '#FEF3C7',
    bellyColor: '#FFFBEB',
    finColor: '#FBBF24',
    size: 0.88,
    topPercent: 66,
    durationMs: 16000,
    delayMs: 3800,
    direction: 'ltr',
    bobAmplitude: 4,
    depthOpacity: 0.9,
  },
  {
    id: 'angel-4',
    species: 'angelfish',
    bodyColor: '#0D9488',
    accentColor: '#99F6E4',
    bellyColor: '#CCFBF1',
    finColor: '#2DD4BF',
    size: 0.78,
    topPercent: 75,
    durationMs: 21500,
    delayMs: 6000,
    direction: 'ltr',
    bobAmplitude: 3,
    depthOpacity: 0.84,
  },
];

interface SwimmingFishProps {
  spec: FishSpec;
  screenWidth: number;
}

const SwimmingFish: React.FC<SwimmingFishProps> = React.memo(
  ({ spec, screenWidth }) => {
    const swim = useRef(new Animated.Value(0)).current;
    const bob = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      swim.setValue(0);
      const swimLoop = Animated.loop(
        Animated.sequence([
          Animated.delay(spec.delayMs),
          Animated.timing(swim, {
            toValue: 1,
            duration: spec.durationMs,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(swim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ]),
      );

      const bobLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(bob, {
            toValue: 1,
            duration: 2400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(bob, {
            toValue: 0,
            duration: 2400,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );

      swimLoop.start();
      bobLoop.start();

      return () => {
        swimLoop.stop();
        bobLoop.stop();
      };
    }, [bob, spec.delayMs, spec.durationMs, swim]);

    const startX = spec.direction === 'ltr' ? -96 : screenWidth + 96;
    const endX = spec.direction === 'ltr' ? screenWidth + 96 : -96;

    const translateX = swim.interpolate({
      inputRange: [0, 1],
      outputRange: [startX, endX],
    });

    const translateY = bob.interpolate({
      inputRange: [0, 1],
      outputRange: [-spec.bobAmplitude, spec.bobAmplitude],
    });

    const svgW = Math.round(64 * spec.size);
    const svgH = Math.round(38 * spec.size);

    const containerStyle = useMemo(
      () => [
        styles.fishContainer,
        {
          opacity: spec.depthOpacity,
          top: `${spec.topPercent}%` as `${number}%`,
          transform: [
            { translateX },
            { translateY },
            { scaleX: spec.direction === 'rtl' ? -1 : 1 },
          ],
        },
      ],
      [spec.depthOpacity, spec.direction, spec.topPercent, translateX, translateY],
    );

    return (
      <Animated.View pointerEvents="none" style={containerStyle}>
        <Svg width={svgW} height={svgH} viewBox="0 0 64 38">
          {spec.species === 'angelfish' ? (
            <>
              <Path d="M16,19 L4,10 Q9,19 4,28 Z" fill={spec.finColor} />
              <Path d="M22,10 L32,2 Q38,9 36,14 Z" fill={spec.finColor} />
              <Path d="M22,28 L32,36 Q38,29 36,24 Z" fill={spec.finColor} />
              <Path
                d="M14,19 Q28,3 48,14 Q56,19 48,24 Q28,35 14,19 Z"
                fill={spec.bodyColor}
              />
              <Path
                d="M26,9 Q30,19 26,29"
                stroke={spec.accentColor}
                strokeWidth="2.5"
                fill="none"
                opacity="0.85"
              />
              <Path
                d="M36,10 Q40,19 36,28"
                stroke={spec.accentColor}
                strokeWidth="2"
                fill="none"
                opacity="0.75"
              />
              <Circle cx="46" cy="17" r="2.6" fill="#FFFFFF" />
              <Circle cx="46.6" cy="17" r="1.4" fill="#0F172A" />
              <Circle cx="46.1" cy="16.4" r="0.6" fill="#FFFFFF" />
            </>
          ) : spec.species === 'tang' ? (
            <>
              <Path d="M16,19 L4,11 Q8,19 4,27 Z" fill={spec.finColor} />
              <Path
                d="M24,11 Q34,4 42,10 L38,14 Z"
                fill={spec.bodyColor}
              />
              <Path
                d="M15,19 C22,6 44,6 54,19 C44,32 22,32 15,19 Z"
                fill={spec.bodyColor}
              />
              <Path
                d="M18,16 Q32,10 44,15 Q34,19 20,21 Z"
                fill={spec.accentColor}
                opacity="0.75"
              />
              <Path
                d="M28,21 Q33,24 31,27 Q26,25 28,21 Z"
                fill={spec.finColor}
                opacity="0.9"
              />
              <Circle cx="46" cy="17" r="2.7" fill="#FFFFFF" />
              <Circle cx="46.6" cy="17" r="1.5" fill="#0F172A" />
              <Circle cx="46.1" cy="16.4" r="0.6" fill="#FFFFFF" />
            </>
          ) : spec.species === 'koi' ? (
            <>
              <Path
                d="M16,19 C8,10 2,12 4,19 C2,26 8,28 16,19 Z"
                fill={spec.finColor}
                opacity="0.9"
              />
              <Path d="M24,12 Q33,6 40,12 Z" fill={spec.finColor} />
              <Path
                d="M14,19 C22,9 44,8 54,19 C44,30 22,29 14,19 Z"
                fill={spec.bodyColor}
              />
              <Ellipse
                cx="32"
                cy="15"
                rx="6"
                ry="3"
                fill={spec.accentColor}
                opacity="0.85"
              />
              <Path
                d="M24,25 Q35,29 46,23"
                stroke={spec.bellyColor}
                strokeWidth="2.2"
                fill="none"
                opacity="0.8"
              />
              <Circle cx="46" cy="17" r="2.6" fill="#FFFFFF" />
              <Circle cx="46.6" cy="17" r="1.4" fill="#0F172A" />
              <Circle cx="46.1" cy="16.4" r="0.6" fill="#FFFFFF" />
            </>
          ) : (
            <>
              <Path
                d="M16,19 C8,10 3,13 5,19 C3,25 8,28 16,19 Z"
                fill={spec.finColor}
              />
              <Path d="M24,11 Q32,4 38,11 Z" fill={spec.finColor} />
              <Path
                d="M14,19 C22,8 44,8 54,19 C44,30 22,30 14,19 Z"
                fill={spec.bodyColor}
              />
              <Path
                d="M26,11 Q29,19 26,27"
                stroke={spec.accentColor}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <Path
                d="M38,11 Q41,19 38,27"
                stroke={spec.accentColor}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <Circle cx="47" cy="17" r="2.7" fill="#FFFFFF" />
              <Circle cx="47.6" cy="17" r="1.5" fill="#0F172A" />
              <Circle cx="47.1" cy="16.4" r="0.6" fill="#FFFFFF" />
            </>
          )}
        </Svg>
      </Animated.View>
    );
  },
);

/**
 * Animated river water footer with seamless flowing ocean waves,
 * unified crystal-blue water color, soft light shafts, rising bubbles,
 * and 4 distinct fish species — identical across Web, .exe, and Android APK.
 */
export const RiverWater: React.FC<RiverWaterProps> = React.memo(
  ({ minHeight = 120, fillRemaining = false }) => {
    const { width, height, isTablet } = useResponsive();
    const theme = useTheme();
    const isDark = theme.mode === 'dark';

    const waveDrift = useRef(new Animated.Value(0)).current;
    const causticPulse = useRef(new Animated.Value(0)).current;
    const bubbleRise = useRef(new Animated.Value(0)).current;

    const isMidOrLargeScreen =
      (width >= 360 && height >= 640) || (isTablet && height >= 600);

    useEffect(() => {
      if (!isMidOrLargeScreen) {
        return;
      }

      const waveLoop = Animated.loop(
        Animated.timing(waveDrift, {
          toValue: 1,
          duration: 4200,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      );

      const causticLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(causticPulse, {
            toValue: 1,
            duration: 2800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(causticPulse, {
            toValue: 0,
            duration: 2800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );

      const bubbleLoop = Animated.loop(
        Animated.timing(bubbleRise, {
          toValue: 1,
          duration: 3600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      );

      waveLoop.start();
      causticLoop.start();
      bubbleLoop.start();

      return () => {
        waveLoop.stop();
        causticLoop.stop();
        bubbleLoop.stop();
      };
    }, [bubbleRise, causticPulse, isMidOrLargeScreen, waveDrift]);

    if (!isMidOrLargeScreen) {
      return null;
    }

    const svgWavePeriod = Math.max(width, 720);
    const svgWaveTranslateX = waveDrift.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -svgWavePeriod],
    });

    const svgWaveBackTranslateX = waveDrift.interpolate({
      inputRange: [0, 1],
      outputRange: [-svgWavePeriod, 0],
    });

    const causticOpacity = causticPulse.interpolate({
      inputRange: [0, 1],
      outputRange: [0.08, 0.22],
    });

    const bubbleY = bubbleRise.interpolate({
      inputRange: [0, 1],
      outputRange: [16, -78],
    });

    const bubbleOpacity = bubbleRise.interpolate({
      inputRange: [0, 0.25, 0.85, 1],
      outputRange: [0, 0.7, 0.48, 0],
    });

    const riverColors = isDark
      ? {
          water: '#0B4A78',
          crestBack: 'rgba(56, 189, 248, 0.24)',
          surfaceRim: 'rgba(186, 230, 253, 0.28)',
          caustic: 'rgba(186, 230, 253, 0.16)',
          reed: '#0D9488',
          pebbleTop: '#1E6495',
          pebbleBody: '#083254',
        }
      : {
          water: '#38BDF8',
          crestBack: 'rgba(186, 230, 253, 0.72)',
          surfaceRim: 'rgba(255, 255, 255, 0.55)',
          caustic: 'rgba(255, 255, 255, 0.28)',
          reed: '#0F766E',
          pebbleTop: '#7DD3FC',
          pebbleBody: '#0369A1',
        };

    const targetHeight = Math.max(
      minHeight,
      Math.min(280, Math.round(height * 0.26)),
    );

    return (
      <View
        testID="river-water-footer"
        pointerEvents="none"
        style={[
          styles.root,
          fillRemaining
            ? [styles.rootFill, { minHeight }]
            : { height: targetHeight },
        ]}>
        {/* Smooth flowing ocean wave top edge (shared across Web & Android/iOS) */}
        <View style={styles.svgWaveHost}>
          <Animated.View
            style={[
              styles.svgWaveTrack,
              {
                width: svgWavePeriod * 2,
                transform: [{ translateX: svgWaveBackTranslateX }],
              },
            ]}>
            <Svg
              width={svgWavePeriod * 2}
              height={34}
              viewBox="0 0 1080 48"
              preserveAspectRatio="none">
              <Path
                d="M0,24 C135,4 270,44 540,24 C675,4 810,44 1080,24 L1080,48 L0,48 Z"
                fill={riverColors.crestBack}
              />
            </Svg>
          </Animated.View>

          <Animated.View
            style={[
              styles.svgWaveTrack,
              {
                width: svgWavePeriod * 2,
                transform: [{ translateX: svgWaveTranslateX }],
              },
            ]}>
            <Svg
              width={svgWavePeriod * 2}
              height={34}
              viewBox="0 0 1080 48"
              preserveAspectRatio="none">
              <Path
                d="M0,24 C135,44 270,4 540,24 C675,44 810,4 1080,24 L1080,48 L0,48 Z"
                fill={riverColors.water}
              />
              <Path
                d="M0,24 C135,44 270,4 540,24 C675,44 810,4 1080,24"
                fill="none"
                stroke={riverColors.surfaceRim}
                strokeWidth="2.5"
              />
            </Svg>
          </Animated.View>
        </View>

        {/* Unified crystal-blue river body */}
        <View
          style={[
            styles.riverBody,
            { backgroundColor: riverColors.water },
          ]}>
          {/* Subtle volumetric sunlight rays */}
          <Animated.View
            style={[
              styles.causticRay,
              styles.causticLeft,
              { backgroundColor: riverColors.caustic, opacity: causticOpacity },
            ]}
          />
          <Animated.View
            style={[
              styles.causticRay,
              styles.causticCenter,
              { backgroundColor: riverColors.caustic, opacity: causticOpacity },
            ]}
          />
          <Animated.View
            style={[
              styles.causticRay,
              styles.causticRight,
              { backgroundColor: riverColors.caustic, opacity: causticOpacity },
            ]}
          />

          {/* Spherical glassy bubbles */}
          <Animated.View
            style={[
              styles.bubble3D,
              styles.bubbleLeft,
              { opacity: bubbleOpacity, transform: [{ translateY: bubbleY }] },
            ]}>
            <View style={styles.bubbleSpecular} />
          </Animated.View>
          <Animated.View
            style={[
              styles.bubble3DSmall,
              styles.bubbleRight,
              { opacity: bubbleOpacity, transform: [{ translateY: bubbleY }] },
            ]}>
            <View style={styles.bubbleSpecularSmall} />
          </Animated.View>

          {/* Swimming fish */}
          {FISH_SPECS.map(spec => (
            <SwimmingFish key={spec.id} spec={spec} screenWidth={width} />
          ))}

          {/* Aquatic reeds */}
          <View style={styles.reedsLeft}>
            <View
              style={[styles.reedTall, { backgroundColor: riverColors.reed }]}
            />
            <View
              style={[styles.reedShort, { backgroundColor: riverColors.reed }]}
            />
          </View>
          <View style={styles.reedsRight}>
            <View
              style={[styles.reedShort, { backgroundColor: riverColors.reed }]}
            />
            <View
              style={[styles.reedTall, { backgroundColor: riverColors.reed }]}
            />
          </View>

          {/* Riverbed pebbles */}
          <View style={styles.riverbed}>
            <View
              style={[
                styles.pebbleWide,
                {
                  backgroundColor: riverColors.pebbleBody,
                  borderTopColor: riverColors.pebbleTop,
                },
              ]}
            />
            <View
              style={[
                styles.pebbleSmall,
                {
                  backgroundColor: riverColors.pebbleBody,
                  borderTopColor: riverColors.pebbleTop,
                },
              ]}
            />
            <View
              style={[
                styles.pebbleMid,
                {
                  backgroundColor: riverColors.pebbleBody,
                  borderTopColor: riverColors.pebbleTop,
                },
              ]}
            />
            <View
              style={[
                styles.pebbleSmall,
                {
                  backgroundColor: riverColors.pebbleBody,
                  borderTopColor: riverColors.pebbleTop,
                },
              ]}
            />
            <View
              style={[
                styles.pebbleWide,
                {
                  backgroundColor: riverColors.pebbleBody,
                  borderTopColor: riverColors.pebbleTop,
                },
              ]}
            />
          </View>
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  root: {
    width: '100%',
    overflow: 'hidden',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  rootFill: {
    flex: 1,
  },
  svgWaveHost: {
    width: '100%',
    height: 34,
    overflow: 'hidden',
    position: 'relative',
  },
  svgWaveTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: 34,
  },
  riverBody: {
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  causticRay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 38,
    transform: [{ skewX: '-18deg' }],
  },
  causticLeft: {
    left: '16%',
  },
  causticCenter: {
    left: '47%',
    width: 50,
  },
  causticRight: {
    right: '17%',
  },
  bubble3D: {
    position: 'absolute',
    bottom: 24,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.72)',
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  bubbleSpecular: {
    position: 'absolute',
    top: 1.5,
    left: 1.5,
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#FFFFFF',
  },
  bubble3DSmall: {
    position: 'absolute',
    bottom: 20,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.68)',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  bubbleSpecularSmall: {
    position: 'absolute',
    top: 1,
    left: 1,
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
  },
  bubbleLeft: {
    left: '22%',
  },
  bubbleRight: {
    right: '26%',
  },
  fishContainer: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  reedsLeft: {
    position: 'absolute',
    bottom: 0,
    left: '7%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    opacity: 0.48,
  },
  reedsRight: {
    position: 'absolute',
    bottom: 0,
    right: '9%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    opacity: 0.48,
  },
  reedTall: {
    width: 4.5,
    height: 28,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    transform: [{ rotate: '-6deg' }],
  },
  reedShort: {
    width: 3.5,
    height: 19,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    transform: [{ rotate: '8deg' }],
  },
  riverbed: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 13,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    opacity: 0.6,
  },
  pebbleWide: {
    width: 38,
    height: 11,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderTopWidth: 2,
  },
  pebbleMid: {
    width: 26,
    height: 9,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderTopWidth: 2,
  },
  pebbleSmall: {
    width: 18,
    height: 7,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderTopWidth: 1.5,
  },
});

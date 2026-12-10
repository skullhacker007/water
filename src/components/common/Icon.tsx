import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export type IconName =
  | 'today'
  | 'water'
  | 'routine'
  | 'settings'
  | 'lock'
  | 'user'
  | 'bell'
  | 'plus'
  | 'undo'
  | 'check'
  | 'google'
  | 'bottle'
  | 'calendar';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  focused?: boolean;
}

/**
 * Pure React Native geometry icons — guaranteed visible on Android, iOS, and tests
 * with zero font-linking dependencies.
 */
export const Icon: React.FC<IconProps> = ({
  name,
  size = 22,
  color = '#0066FF',
  focused = false,
}) => {
  const stroke = Math.max(1.8, Math.round(size * 0.095));

  switch (name) {
    case 'today': {
      // Modern 4-tile dashboard grid
      const tile = Math.round(size * 0.36);
      const gap = Math.max(2, Math.round(size * 0.1));
      const r = Math.max(2, Math.round(size * 0.12));
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View style={{ flexDirection: 'row', gap }}>
            <View
              style={{
                width: tile,
                height: tile,
                borderRadius: r,
                backgroundColor: focused ? color : 'transparent',
                borderWidth: stroke,
                borderColor: color,
              }}
            />
            <View
              style={{
                width: tile,
                height: tile,
                borderRadius: r,
                backgroundColor: focused ? color : 'transparent',
                borderWidth: stroke,
                borderColor: color,
              }}
            />
          </View>
          <View style={{ flexDirection: 'row', gap, marginTop: gap }}>
            <View
              style={{
                width: tile,
                height: tile,
                borderRadius: r,
                backgroundColor: focused ? color : 'transparent',
                borderWidth: stroke,
                borderColor: color,
              }}
            />
            <View
              style={{
                width: tile,
                height: tile,
                borderRadius: r,
                backgroundColor: color,
                opacity: focused ? 0.55 : 0.35,
              }}
            />
          </View>
        </View>
      );
    }

    case 'water': {
      // Teardrop: square rotated 45deg with 3 rounded corners and 1 sharp top corner
      const drop = Math.round(size * 0.62);
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: drop,
              height: drop,
              marginTop: Math.round(size * 0.12),
              borderTopLeftRadius: 2,
              borderTopRightRadius: drop / 2,
              borderBottomLeftRadius: drop / 2,
              borderBottomRightRadius: drop / 2,
              transform: [{ rotate: '45deg' }],
              backgroundColor: focused ? color : 'transparent',
              borderWidth: stroke,
              borderColor: color,
            }}
          />
        </View>
      );
    }

    case 'routine': {
      // Clock face with hour & minute hands
      const d = Math.round(size * 0.82);
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={[
              styles.center,
              {
                width: d,
                height: d,
                borderRadius: d / 2,
                borderWidth: stroke,
                borderColor: color,
                backgroundColor: focused ? `${color}18` : 'transparent',
              },
            ]}>
            <View
              style={{
                position: 'absolute',
                width: stroke,
                height: d * 0.28,
                backgroundColor: color,
                borderRadius: stroke,
                top: d * 0.2,
              }}
            />
            <View
              style={{
                position: 'absolute',
                width: d * 0.24,
                height: stroke,
                backgroundColor: color,
                borderRadius: stroke,
                left: d * 0.48,
              }}
            />
          </View>
        </View>
      );
    }

    case 'settings': {
      // Three crisp horizontal slider bars with knobs
      const w = Math.round(size * 0.82);
      const knob = Math.round(size * 0.22);
      const rowGap = Math.max(3, Math.round(size * 0.14));
      return (
        <View style={[styles.center, { width: size, height: size, gap: rowGap }]}>
          {[0.2, 0.65, 0.35].map((pos, idx) => (
            <View
              key={idx}
              style={{
                width: w,
                height: stroke,
                backgroundColor: color,
                borderRadius: stroke,
                justifyContent: 'center',
              }}>
              <View
                style={{
                  position: 'absolute',
                  left: Math.round((w - knob) * pos),
                  width: knob,
                  height: knob,
                  borderRadius: knob / 2,
                  backgroundColor: focused ? color : '#FFFFFF',
                  borderWidth: stroke,
                  borderColor: color,
                }}
              />
            </View>
          ))}
        </View>
      );
    }

    case 'lock': {
      const bw = Math.round(size * 0.66);
      const bh = Math.round(size * 0.46);
      const sw = Math.round(size * 0.42);
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: sw,
              height: Math.round(size * 0.28),
              borderTopLeftRadius: sw / 2,
              borderTopRightRadius: sw / 2,
              borderWidth: stroke,
              borderBottomWidth: 0,
              borderColor: color,
              marginBottom: -1,
            }}
          />
          <View
            style={{
              width: bw,
              height: bh,
              borderRadius: Math.max(3, Math.round(size * 0.14)),
              backgroundColor: focused ? color : 'transparent',
              borderWidth: stroke,
              borderColor: color,
            }}
          />
        </View>
      );
    }

    case 'user': {
      const head = Math.round(size * 0.34);
      const bodyW = Math.round(size * 0.68);
      const bodyH = Math.round(size * 0.32);
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: head,
              height: head,
              borderRadius: head / 2,
              borderWidth: stroke,
              borderColor: color,
              backgroundColor: focused ? color : 'transparent',
              marginBottom: Math.max(2, Math.round(size * 0.08)),
            }}
          />
          <View
            style={{
              width: bodyW,
              height: bodyH,
              borderTopLeftRadius: bodyW / 2,
              borderTopRightRadius: bodyW / 2,
              borderWidth: stroke,
              borderBottomWidth: 0,
              borderColor: color,
              backgroundColor: focused ? color : 'transparent',
            }}
          />
        </View>
      );
    }

    case 'bell': {
      const w = Math.round(size * 0.6);
      const h = Math.round(size * 0.54);
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: w,
              height: h,
              borderTopLeftRadius: w / 2,
              borderTopRightRadius: w / 2,
              borderBottomLeftRadius: 3,
              borderBottomRightRadius: 3,
              borderWidth: stroke,
              borderColor: color,
              backgroundColor: focused ? `${color}22` : 'transparent',
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.74),
              height: stroke,
              backgroundColor: color,
              borderRadius: stroke,
              marginTop: -stroke / 2,
            }}
          />
          <View
            style={{
              width: Math.round(size * 0.18),
              height: Math.round(size * 0.12),
              borderBottomLeftRadius: 4,
              borderBottomRightRadius: 4,
              backgroundColor: color,
              marginTop: 1,
            }}
          />
        </View>
      );
    }

    case 'plus': {
      const len = Math.round(size * 0.66);
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              position: 'absolute',
              width: len,
              height: stroke,
              backgroundColor: color,
              borderRadius: stroke,
            }}
          />
          <View
            style={{
              position: 'absolute',
              width: stroke,
              height: len,
              backgroundColor: color,
              borderRadius: stroke,
            }}
          />
        </View>
      );
    }

    case 'undo': {
      const len = Math.round(size * 0.45);
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: len,
              height: len,
              borderLeftWidth: stroke,
              borderBottomWidth: stroke,
              borderColor: color,
              transform: [{ rotate: '45deg' }],
              marginLeft: Math.round(size * 0.12),
            }}
          />
        </View>
      );
    }

    case 'check': {
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: Math.round(size * 0.56),
              height: Math.round(size * 0.3),
              borderLeftWidth: stroke * 1.1,
              borderBottomWidth: stroke * 1.1,
              borderColor: color,
              transform: [{ rotate: '-45deg' }, { translateY: -2 }],
            }}
          />
        </View>
      );
    }

    case 'bottle': {
      const bw = Math.round(size * 0.42);
      const bh = Math.round(size * 0.62);
      const capW = Math.round(size * 0.24);
      const capH = Math.round(size * 0.14);
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              width: capW,
              height: capH,
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
              backgroundColor: color,
              marginBottom: 1,
            }}
          />
          <View
            style={{
              width: bw,
              height: bh,
              borderRadius: Math.round(size * 0.12),
              borderWidth: stroke,
              borderColor: color,
              backgroundColor: focused ? `${color}22` : 'transparent',
            }}
          />
        </View>
      );
    }

    case 'google': {
      return (
        <View
          style={[
            styles.center,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: '#FFFFFF',
              borderWidth: 1,
              borderColor: '#E2E8F0',
            },
          ]}>
          <Text
            style={{
              color: '#0066FF',
              fontSize: Math.round(size * 0.62),
              fontWeight: '700',
              lineHeight: Math.round(size * 0.72),
            }}>
            G
          </Text>
        </View>
      );
    }

    case 'calendar': {
      const box = Math.round(size * 0.8);
      const r = Math.max(3, Math.round(size * 0.16));
      return (
        <View style={[styles.center, { width: size, height: size }]}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: Math.round(box * 0.56),
              marginBottom: -1,
            }}>
            <View
              style={{
                width: stroke,
                height: Math.max(3, Math.round(size * 0.16)),
                backgroundColor: color,
                borderRadius: stroke,
              }}
            />
            <View
              style={{
                width: stroke,
                height: Math.max(3, Math.round(size * 0.16)),
                backgroundColor: color,
                borderRadius: stroke,
              }}
            />
          </View>
          <View
            style={{
              width: box,
              height: Math.round(box * 0.86),
              borderRadius: r,
              borderWidth: stroke,
              borderColor: color,
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'flex-start',
            }}>
            <View
              style={{
                width: '100%',
                height: Math.max(3, Math.round(size * 0.2)),
                backgroundColor: focused ? color : `${color}33`,
              }}
            />
          </View>
        </View>
      );
    }
  }
};

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

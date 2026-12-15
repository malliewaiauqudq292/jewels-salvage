import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Wind } from 'lucide-react-native';

import { OXYGEN_CRITICAL, OXYGEN_TWEEN_MS, OXYGEN_WARN } from '../constants/config';
import theme from '../constants/theme';

type Props = {
  value: number;
  max: number;
};

export function oxygenColor(value: number): string {
  if (value < OXYGEN_CRITICAL) {
    return theme.colors.accent.danger;
  }
  if (value < OXYGEN_WARN) {
    return theme.colors.accent.warn;
  }
  return theme.colors.accent.teal;
}

/**
 * The bar tween is JS-driven (a layout property), so it is kept to a single
 * short 320 ms step per scan — never a continuous animation.
 * This file deliberately contains no native-driver animation.
 */
function OxygenGauge({ value, max }: Props) {
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const grow = useRef(new Animated.Value(ratio)).current;
  const tint = oxygenColor(value);

  useEffect(() => {
    const anim = Animated.timing(grow, {
      toValue: ratio,
      duration: OXYGEN_TWEEN_MS,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [grow, ratio]);

  const fill = grow.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.root}>
      <View style={styles.labelRow}>
        <View style={styles.labelLeft}>
          <Wind size={14} color={theme.colors.accent.teal} strokeWidth={2.4} />
          <Text style={styles.caption}>OXYGEN</Text>
        </View>
        <Text style={[styles.readout, { color: tint }]}>
          {Math.round(value)} / {max}
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fillWrap, { width: fill }]}>
          <LinearGradient
            colors={theme.gradients.oxygen}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%' },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  labelLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  caption: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2,
    lineHeight: 14,
    color: theme.colors.text.muted,
  },
  readout: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.6,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  track: {
    width: '100%',
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(255,255,255,0.07)',
    overflow: 'hidden',
  },
  fillWrap: { height: 14, borderRadius: 7, overflow: 'hidden' },
});

export default OxygenGauge;

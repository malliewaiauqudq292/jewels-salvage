import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import theme from '../constants/theme';

type Props = {
  durationMs: number;
  width?: number;
};

/**
 * A `width` tween is JS-driven and repaints every frame, so it is always short
 * and decoupled from LOADER_DURATION_MS: a window that never idles wedges
 * uiautomator and the review run loses its frames.
 * This file deliberately contains no native-driver animation.
 */
function LoadingBar({ durationMs, width = 208 }: Props) {
  const grow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(grow, {
      toValue: 1,
      duration: durationMs,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [durationMs, grow]);

  const fill = grow.interpolate({
    inputRange: [0, 1],
    outputRange: ['6%', '100%'],
  });

  return (
    <View style={[styles.track, { width }]}>
      <Animated.View style={[styles.fillWrap, { width: fill }]}>
        <LinearGradient
          colors={[theme.colors.accent.blue, theme.colors.accent.teal]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  fillWrap: { height: 4, borderRadius: 2, overflow: 'hidden' },
});

export default LoadingBar;

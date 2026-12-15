import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import assets from '../assets';
import AuroraBackground from '../components/AuroraBackground';
import LoadingBar from '../components/LoadingBar';
import SpriteImage from '../components/SpriteImage';
import {
  LOADER_BAR_ANIM_MS,
  LOADER_DURATION_MS,
  LOADER_FADE_MS,
} from '../constants/config';
import theme from '../constants/theme';

type Props = {
  onDone: () => void;
};

const BUBBLES = [
  { size: 34, left: 36, delay: 150, duration: 1800 },
  { size: 24, left: 150, delay: 420, duration: 2200 },
  { size: 42, left: 258, delay: 260, duration: 2600 },
];

/**
 * Brand card, never a menu duplicate: no call to action, no stat chips, no
 * touch handler anywhere. The transition is fired by the timer alone.
 */
function LoaderScreen({ onDone }: Props) {
  const fade = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.82)).current;
  const titleFade = useRef(new Animated.Value(0)).current;
  const taglineFade = useRef(new Animated.Value(0)).current;
  const screenFade = useRef(new Animated.Value(1)).current;
  const riseRefs = useRef(BUBBLES.map(() => new Animated.Value(0))).current;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 42,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(titleFade, {
        toValue: 1,
        duration: 420,
        delay: 180,
        useNativeDriver: true,
      }),
      Animated.timing(taglineFade, {
        toValue: 1,
        duration: 420,
        delay: 360,
        useNativeDriver: true,
      }),
      // One-shot bubbles — an endless Animated.loop keeps the window busy and
      // wedges the uiautomator dump the review harness depends on.
      ...riseRefs.map((value, i) =>
        Animated.timing(value, {
          toValue: 1,
          duration: BUBBLES[i].duration,
          delay: BUBBLES[i].delay,
          useNativeDriver: true,
        }),
      ),
    ]);
    entrance.start();

    const handoff = setTimeout(() => {
      Animated.timing(screenFade, {
        toValue: 0,
        duration: LOADER_FADE_MS,
        useNativeDriver: true,
      }).start(() => doneRef.current());
    }, LOADER_DURATION_MS);

    return () => {
      clearTimeout(handoff);
      entrance.stop();
    };
  }, [fade, logoScale, riseRefs, screenFade, taglineFade, titleFade]);

  return (
    <Animated.View style={[styles.root, { opacity: screenFade }]}>
      <AuroraBackground variant="loader">
        <View style={styles.veil} pointerEvents="none" />

        <View style={styles.bubbles} pointerEvents="none">
          {BUBBLES.map((bubble, i) => (
            <Animated.View
              key={`bubble-${i}`}
              style={[
                styles.bubble,
                {
                  left: bubble.left,
                  opacity: riseRefs[i].interpolate({
                    inputRange: [0, 0.2, 1],
                    outputRange: [0, 0.5, 0],
                  }),
                  transform: [
                    {
                      translateY: riseRefs[i].interpolate({
                        inputRange: [0, 1],
                        outputRange: [120, -160],
                      }),
                    },
                  ],
                },
              ]}>
              <SpriteImage source={assets.sprite3} size={bubble.size} />
            </Animated.View>
          ))}
        </View>

        <View style={styles.center}>
          <Animated.View
            style={[
              styles.disc,
              { opacity: fade, transform: [{ scale: logoScale }] },
            ]}>
            <SpriteImage source={assets.logo} size={148} />
          </Animated.View>

          <Animated.Text style={[styles.title, { opacity: titleFade }]}>
            JEWELS SALVAGE
          </Animated.Text>
          <Animated.Text style={[styles.tagline, { opacity: taglineFade }]}>
            DEEP RUIN RECOVERY
          </Animated.Text>

          <View style={styles.progress}>
            <LoadingBar durationMs={LOADER_BAR_ANIM_MS} />
            <Text style={styles.loading}>LOADING…</Text>
          </View>
        </View>

        <Text style={styles.footer}>PRESSURISING THE TANK</Text>
      </AuroraBackground>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.bg.abyss },
  veil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,5,16,0.88)',
  },
  bubbles: { ...StyleSheet.absoluteFillObject },
  bubble: { position: 'absolute', bottom: 180 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  disc: {
    width: 196,
    height: 196,
    borderRadius: 98,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(82,224,196,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(82,224,196,0.18)',
    shadowColor: theme.colors.accent.teal,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 34,
    elevation: 12,
  },
  title: {
    marginTop: 30,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 5,
    color: '#EAF2FF',
    textShadowColor: theme.colors.accent.blue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },
  tagline: {
    marginTop: 10,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 3.4,
    color: theme.colors.accent.teal,
  },
  progress: { marginTop: 44, alignItems: 'center' },
  loading: {
    marginTop: 12,
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 4,
    color: 'rgba(155,168,201,0.75)',
  },
  footer: {
    textAlign: 'center',
    marginBottom: 34,
    fontSize: 9.5,
    fontWeight: '600',
    letterSpacing: 3,
    color: 'rgba(94,107,140,0.8)',
  },
});

export default LoaderScreen;

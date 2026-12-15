import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import assets from '../assets';
import { FRAGMENTS_PER_ARTIFACT } from '../constants/config';
import theme from '../constants/theme';
import SpriteImage from './SpriteImage';

type Props = {
  artifactName: string;
  filled: number;
  assembling: boolean;
};

/** Four shard slots; a filled slot pops once on arrival, nothing loops. */
function FragmentTray({ artifactName, filled, assembling }: Props) {
  const pop = useRef(new Animated.Value(1)).current;
  const lastFilled = useRef(filled);

  useEffect(() => {
    if (filled === lastFilled.current) {
      return;
    }
    lastFilled.current = filled;
    pop.setValue(0.6);
    Animated.spring(pop, {
      toValue: 1,
      tension: theme.animation.pop.tension,
      friction: theme.animation.pop.friction,
      useNativeDriver: true,
    }).start();
  }, [filled, pop]);

  const slots = [];
  for (let i = 0; i < FRAGMENTS_PER_ARTIFACT; i += 1) {
    const done = i < filled;
    const isNewest = done && i === filled - 1;
    slots.push(
      <Animated.View
        key={`slot-${i}`}
        pointerEvents="box-none"
        style={[
          styles.slot,
          done ? styles.slotFilled : styles.slotEmpty,
          assembling && done ? styles.slotAssembling : null,
          isNewest ? { transform: [{ scale: pop }] } : null,
        ]}>
        {done ? (
          <SpriteImage source={assets.sprite2} size={26} />
        ) : (
          <Text style={styles.dot}>·</Text>
        )}
      </Animated.View>,
    );
  }

  return (
    <View style={styles.root}>
      <View style={styles.labelCol}>
        <Text style={styles.caption}>ARTIFACT</Text>
        <Text style={styles.name} numberOfLines={1}>
          {artifactName}
        </Text>
      </View>
      <View style={styles.slots}>{slots}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.ui.border,
    backgroundColor: theme.colors.ui.glass,
  },
  labelCol: { flexShrink: 1, paddingRight: 10 },
  caption: {
    fontSize: 9.5,
    fontWeight: '600',
    letterSpacing: 1.8,
    lineHeight: 12,
    color: theme.colors.text.muted,
  },
  name: {
    marginTop: 3,
    fontSize: 12.5,
    fontWeight: '700',
    letterSpacing: 1.2,
    lineHeight: 15,
    color: theme.colors.text.secondary,
  },
  slots: { flexDirection: 'row', gap: 8 },
  slot: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  slotEmpty: {
    borderColor: 'rgba(255,255,255,0.14)',
    borderStyle: 'dashed',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  slotFilled: {
    borderColor: theme.colors.accent.blue,
    backgroundColor: 'rgba(65,105,225,0.20)',
  },
  slotAssembling: {
    borderColor: theme.colors.accent.teal,
    backgroundColor: 'rgba(82,224,196,0.22)',
  },
  dot: {
    fontSize: 16,
    lineHeight: 18,
    color: theme.colors.text.muted,
  },
});

export default FragmentTray;

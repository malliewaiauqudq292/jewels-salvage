import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import assets from '../assets';
import { CELL, CELL_FACE, CELL_GAP, CELL_SPRITE, DIVER_SPRITE } from '../constants/layout';
import theme from '../constants/theme';
import { CellContent } from '../game/ruinGenerator';
import SpriteImage from './SpriteImage';

type Props = {
  index: number;
  content: CellContent;
  revealed: boolean;
  sonar: number;
  cost: number;
  affordable: boolean;
  isDiver: boolean;
  inTrail: boolean;
  assistOn: boolean;
  locked: boolean;
  onScan: (index: number) => void;
};

const CONTENT_SPRITE: Record<CellContent, number | null> = {
  silt: null,
  moonstone: assets.sprite1,
  fragment: assets.sprite2,
  air: assets.sprite3,
  shaft: assets.sprite4,
};

function sonarTint(count: number): string {
  if (count >= 3) {
    return theme.colors.accent.teal;
  }
  if (count >= 1) {
    return theme.colors.text.secondary;
  }
  return theme.colors.text.muted;
}

function faceStyleFor(content: CellContent) {
  switch (content) {
    case 'moonstone':
      return styles.faceMoonstone;
    case 'fragment':
      return styles.faceFragment;
    case 'air':
      return styles.faceAir;
    case 'shaft':
      return styles.faceShaft;
    default:
      return styles.faceEmpty;
  }
}

/** One board slot: all six visual states plus the press-in air-cost preview. */
function RuinCell({
  index,
  content,
  revealed,
  sonar,
  cost,
  affordable,
  isDiver,
  inTrail,
  assistOn,
  locked,
  onScan,
}: Props) {
  const pop = useRef(new Animated.Value(revealed ? 1 : 0.4)).current;
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!revealed) {
      pop.setValue(0.4);
      return;
    }
    Animated.spring(pop, {
      toValue: 1,
      tension: theme.animation.pop.tension,
      friction: theme.animation.pop.friction,
      useNativeDriver: true,
    }).start();
  }, [pop, revealed]);

  const handlePress = useCallback(() => {
    onScan(index);
  }, [index, onScan]);

  const handlePressIn = useCallback(() => setPreview(true), []);
  const handlePressOut = useCallback(() => setPreview(false), []);

  const disabled = revealed || locked || !affordable;
  const sprite = revealed ? CONTENT_SPRITE[content] : null;
  const showSonar = revealed && assistOn && content !== 'shaft';

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={disabled ? undefined : handlePressIn}
      onPressOut={disabled ? undefined : handlePressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={revealed ? `Cell ${index + 1} scanned` : `Scan cell ${index + 1}`}
      style={styles.slot}>
      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.face,
          revealed ? faceStyleFor(content) : styles.faceSealed,
          !revealed && !affordable ? styles.faceUnreachable : null,
          revealed ? { transform: [{ scale: pop }] } : null,
        ]}>
        {revealed ? null : <View style={styles.silt} />}
        {sprite ? <SpriteImage source={sprite} size={CELL_SPRITE} /> : null}
        {showSonar && !sprite ? (
          <Text style={[styles.sonar, { color: sonarTint(sonar) }]}>{sonar}</Text>
        ) : null}
        {!assistOn && revealed && !sprite ? <Text style={styles.blind}>·</Text> : null}
        {isDiver ? (
          <View style={styles.diverRing}>
            <SpriteImage source={assets.sprite5} size={DIVER_SPRITE} />
          </View>
        ) : null}
        {inTrail && !isDiver ? <View style={styles.trailDot} /> : null}
        {preview && !disabled ? (
          <View style={styles.costBadge}>
            <Text style={styles.costText}>-{cost}</Text>
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slot: {
    width: CELL,
    height: CELL,
    padding: CELL_GAP,
  },
  face: {
    width: CELL_FACE,
    height: CELL_FACE,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faceSealed: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: 'rgba(255,255,255,0.09)',
  },
  faceUnreachable: {
    opacity: 0.45,
    borderColor: theme.colors.accent.danger,
  },
  faceEmpty: {
    backgroundColor: 'rgba(10,22,40,0.85)',
    borderColor: 'rgba(255,255,255,0.05)',
  },
  faceMoonstone: {
    backgroundColor: 'rgba(82,224,196,0.14)',
    borderColor: theme.colors.accent.teal,
  },
  faceFragment: {
    backgroundColor: 'rgba(65,105,225,0.18)',
    borderColor: theme.colors.accent.blue,
  },
  faceAir: {
    backgroundColor: 'rgba(82,224,196,0.08)',
    borderColor: 'rgba(82,224,196,0.30)',
  },
  faceShaft: {
    backgroundColor: 'rgba(242,169,59,0.14)',
    borderColor: theme.colors.accent.warn,
  },
  silt: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  sonar: {
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
  blind: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 18,
    color: theme.colors.text.muted,
  },
  diverRing: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width: CELL_FACE,
    height: CELL_FACE,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.accent.teal,
    backgroundColor: 'rgba(82,224,196,0.10)',
  },
  trailDot: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(82,224,196,0.35)',
  },
  costBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    paddingHorizontal: 4,
    height: 15,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(2,4,12,0.85)',
    borderWidth: 1,
    borderColor: theme.colors.ui.borderAccent,
  },
  costText: {
    fontSize: 9,
    fontWeight: '800',
    lineHeight: 11,
    color: theme.colors.accent.teal,
  },
});

export default React.memo(RuinCell);

import React from 'react';
import { Animated, Pressable, StyleSheet, Text } from 'react-native';

import theme from '../constants/theme';
import usePressScale from '../hooks/usePressScale';

type Props = {
  label: string;
  onPress: () => void;
  height?: number;
  tone?: 'neutral' | 'warn';
};

/** Text-only on purpose: a clean button beats a crooked one with a glyph. */
function SecondaryButton({ label, onPress, height = 50, tone = 'neutral' }: Props) {
  const { scale, onPressIn, onPressOut } = usePressScale(0.95);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={[styles.press, { height }]}>
      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.body,
          { height, transform: [{ scale }] },
          tone === 'warn' ? styles.bodyWarn : null,
        ]}>
        <Text
          style={[styles.label, tone === 'warn' ? styles.labelWarn : null]}
          numberOfLines={1}>
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  press: { width: '100%' },
  body: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: theme.colors.ui.glass,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyWarn: {
    borderColor: 'rgba(242,169,59,0.40)',
    backgroundColor: 'rgba(242,169,59,0.10)',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.8,
    lineHeight: 18,
    color: theme.colors.text.secondary,
  },
  labelWarn: { color: theme.colors.accent.warn },
});

export default SecondaryButton;

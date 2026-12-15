import React from 'react';
import {
  Animated,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { LucideIcon } from 'lucide-react-native';

import assets from '../assets';
import theme from '../constants/theme';
import usePressScale from '../hooks/usePressScale';

type Props = {
  label: string;
  onPress: () => void;
  Icon?: LucideIcon;
  variant?: 'blue' | 'teal';
  disabled?: boolean;
  height?: number;
};

const ICON = 24; // every primary icon is exactly 24x24 — no decimals, no drift

/**
 * The Pressable is the PARENT and the Animated.View its CHILD: a native-driver
 * transform on a wrapper eats onPress on Android release. The wrapper also
 * carries pointerEvents="box-none" so touches always reach the Pressable.
 */
function PrimaryButton({
  label,
  onPress,
  Icon,
  variant = 'blue',
  disabled = false,
  height = 62,
}: Props) {
  const { scale, onPressIn, onPressOut } = usePressScale(0.96);
  const teal = variant === 'teal';
  const textColor = disabled
    ? theme.colors.text.muted
    : teal
    ? '#041018'
    : theme.colors.text.primary;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={disabled ? undefined : onPressIn}
      onPressOut={disabled ? undefined : onPressOut}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      style={[styles.press, { height }]}>
      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.body,
          { height, transform: [{ scale }] },
          disabled ? styles.bodyDisabled : teal ? theme.shadows.buttonTeal : theme.shadows.button,
          disabled
            ? null
            : { borderColor: teal ? 'rgba(4,16,24,0.35)' : theme.colors.ui.borderAccent },
        ]}>
        <ImageBackground
          source={assets.buttonRect}
          resizeMode="cover"
          style={styles.plate}
          imageStyle={styles.plateImage}>
          {disabled ? null : (
            <LinearGradient
              colors={teal ? theme.gradients.buttonTeal : theme.gradients.button}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[StyleSheet.absoluteFill, styles.wash]}
            />
          )}
          <View style={styles.row}>
            {Icon ? <Icon size={ICON} color={textColor} strokeWidth={2.4} /> : null}
            <Text style={[styles.label, { color: textColor }]} numberOfLines={1}>
              {label}
            </Text>
          </View>
        </ImageBackground>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  press: { width: '100%' },
  body: {
    width: '100%',
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.ui.borderAccent,
    overflow: 'hidden',
    backgroundColor: theme.colors.bg.tertiary,
  },
  bodyDisabled: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderColor: theme.colors.ui.border,
  },
  plate: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  plateImage: { opacity: 0.45 },
  wash: { opacity: 0.92 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2.4,
    lineHeight: ICON,
  },
});

export default PrimaryButton;

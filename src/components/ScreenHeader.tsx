import React from 'react';
import {
  Animated,
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import assets from '../assets';
import { HEADER_BAR_H, HEADER_TOP_PAD } from '../constants/layout';
import theme from '../constants/theme';
import usePressScale from '../hooks/usePressScale';

type IconButtonProps = {
  icon: ImageSourcePropType;
  onPress: () => void;
  accessibilityLabel: string;
};

/** Round 48 dp navigation button on the `button_round` plate. */
export function HeaderIconButton({ icon, onPress, accessibilityLabel }: IconButtonProps) {
  const { scale, onPressIn, onPressOut } = usePressScale(0.92);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={styles.iconPress}>
      <Animated.View
        pointerEvents="box-none"
        style={[styles.iconBody, { transform: [{ scale }] }]}>
        <Image source={assets.buttonRound} resizeMode="contain" style={styles.plate} />
        <Image source={icon} resizeMode="contain" style={styles.glyph} />
      </Animated.View>
    </Pressable>
  );
}

type Props = {
  title: string;
  subtitle?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  transparent?: boolean;
};

/**
 * One header for every screen (Menu / Game / GameOver). Screens change only
 * the slots, so badge and button styling cannot drift between them.
 */
function ScreenHeader({ title, subtitle, leftSlot, rightSlot, transparent }: Props) {
  return (
    <View style={[styles.header, transparent ? styles.headerTransparent : null]}>
      <View style={styles.side}>{leftSlot ?? null}</View>
      <View style={styles.center}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={[styles.side, styles.sideRight]}>{rightSlot ?? null}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: HEADER_TOP_PAD,
    height: HEADER_TOP_PAD + HEADER_BAR_H,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    backgroundColor: 'rgba(5,8,22,0.62)',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.ui.border,
  },
  headerTransparent: {
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
  },
  side: { width: 112, alignItems: 'flex-start', justifyContent: 'center' },
  sideRight: { alignItems: 'flex-end' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 2.6,
    color: theme.colors.text.muted,
  },
  subtitle: {
    marginTop: 2,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: theme.colors.text.primary,
  },
  iconPress: { width: 48, height: 48 },
  iconBody: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plate: { position: 'absolute', width: 48, height: 48, opacity: 0.85 },
  glyph: { width: 24, height: 24, opacity: 0.92 },
});

export default ScreenHeader;

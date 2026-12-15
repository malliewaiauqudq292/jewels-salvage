import React from 'react';
import {
  Image,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
  StyleSheet,
} from 'react-native';

type Props = {
  source: ImageSourcePropType;
  size: number;
  style?: StyleProp<ImageStyle>;
  opacity?: number;
};

/**
 * Codex ships transparent PNGs, so a sprite is drawn as a plain <Image> with a
 * fixed square size and `contain`. Never inside an overflow:'hidden' wrapper
 * blown up to 140 % — that old white-background hack now draws a visible
 * bubble around the object — and never stretched.
 */
function SpriteImage({ source, size, style, opacity }: Props) {
  return (
    <Image
      source={source}
      resizeMode="contain"
      style={[styles.base, { width: size, height: size }, opacity === undefined ? null : { opacity }, style]}
    />
  );
}

const styles = StyleSheet.create({
  base: { alignSelf: 'center' },
});

export default React.memo(SpriteImage);

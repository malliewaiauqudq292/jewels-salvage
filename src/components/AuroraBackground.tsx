import React from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

import assets from '../assets';
import theme from '../constants/theme';

export type AuroraVariant = 'loader' | 'menu' | 'game' | 'result';

type Blob = {
  size: number;
  color: string;
  opacity: number;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
};

type VariantSpec = {
  gradient: string[];
  locations: number[];
  art: number;
  blobs: Blob[];
};

/**
 * The single place screen backgrounds are defined, so "Loader is visually not
 * Menu" is structural rather than a thing to remember. All four screens share
 * the one background picture and differ by scrim and aurora decor.
 */
const VARIANTS: Record<AuroraVariant, VariantSpec> = {
  loader: {
    gradient: theme.gradients.loader,
    locations: [0, 0.52, 1],
    art: 0.16,
    blobs: [
      { size: 280, color: theme.colors.accent.blue, opacity: 0.13, top: 60, left: -90 },
      { size: 220, color: theme.colors.accent.teal, opacity: 0.1, bottom: 110, right: -70 },
    ],
  },
  menu: {
    gradient: theme.gradients.menuScrim,
    locations: [0, 0.42, 0.78],
    art: 1,
    blobs: [
      { size: 260, color: theme.colors.accent.blue, opacity: 0.16, top: 120, left: -80 },
      { size: 240, color: theme.colors.accent.teal, opacity: 0.12, top: 240, right: -70 },
    ],
  },
  game: {
    gradient: theme.gradients.gameScrim,
    locations: [0, 0.5, 1],
    art: 0.1,
    blobs: [
      { size: 240, color: theme.colors.accent.blue, opacity: 0.1, top: 180, left: -60 },
      { size: 200, color: theme.colors.space.purple, opacity: 0.1, bottom: 60, right: -60 },
    ],
  },
  result: {
    gradient: theme.gradients.resultScrim,
    locations: [0, 0.48, 1],
    art: 0.22,
    blobs: [
      { size: 280, color: theme.colors.accent.teal, opacity: 0.14, top: 90, right: -90 },
      { size: 240, color: theme.colors.accent.blue, opacity: 0.12, bottom: 120, left: -80 },
    ],
  },
};

type Props = {
  variant: AuroraVariant;
  children: React.ReactNode;
};

function AuroraBackground({ variant, children }: Props) {
  const spec = VARIANTS[variant];

  return (
    <ImageBackground
      source={assets.bgGame}
      resizeMode="cover"
      style={styles.root}
      imageStyle={{ opacity: spec.art }}>
      <LinearGradient
        colors={spec.gradient}
        locations={spec.locations}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {spec.blobs.map((blob, i) => (
          <View
            key={`${variant}-blob-${i}`}
            style={[
              styles.blob,
              {
                width: blob.size,
                height: blob.size,
                borderRadius: blob.size / 2,
                backgroundColor: blob.color,
                opacity: blob.opacity,
                top: blob.top,
                bottom: blob.bottom,
                left: blob.left,
                right: blob.right,
              },
            ]}
          />
        ))}
      </View>
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.bg.primary },
  blob: { position: 'absolute' },
});

export default AuroraBackground;

import React, { useCallback, useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Gem, Puzzle, Trophy, Waves } from 'lucide-react-native';

import assets, { SALVAGE_LEGEND } from '../assets';
import AuroraBackground from '../components/AuroraBackground';
import ChipToggle from '../components/ChipToggle';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import SpriteImage from '../components/SpriteImage';
import StatCard from '../components/StatCard';
import { FRAGMENTS_PER_ARTIFACT } from '../constants/config';
import theme from '../constants/theme';
import { getSite } from '../game/diveSites';
import { setAssist } from '../game/progress';
import useProgress from '../hooks/useProgress';
import { formatNumber } from '../utils/format';

type Props = {
  onStartDive: () => void;
};

function MenuScreen({ onStartDive }: Props) {
  const progress = useProgress();
  const site = getSite(progress.currentSite);
  const fragments = progress.fragmentsBySite[site.index] ?? 0;

  const sheetRise = useRef(new Animated.Value(36)).current;
  const sheetFade = useRef(new Animated.Value(0)).current;
  const heroFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // One-shot entrance only. Nothing on this screen loops, so uiautomator can
    // always dump the tree here.
    const entrance = Animated.parallel([
      Animated.timing(heroFade, { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.timing(sheetFade, {
        toValue: 1,
        duration: 420,
        delay: 80,
        useNativeDriver: true,
      }),
      Animated.spring(sheetRise, {
        toValue: 0,
        tension: theme.animation.spring.tension,
        friction: theme.animation.spring.friction,
        delay: 80,
        useNativeDriver: true,
      }),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [heroFade, sheetFade, sheetRise]);

  const handleAssist = useCallback((next: string) => {
    setAssist(next === 'ON');
  }, []);

  const showMoonstones = progress.moonstones > 0;
  const showFragments = fragments > 0;
  const showBest = progress.bestScore > 0;
  const visiblePills =
    (showMoonstones ? 1 : 0) + (showFragments ? 1 : 0) + (showBest ? 1 : 0);
  const showStats = visiblePills >= 2;

  return (
    <AuroraBackground variant="menu">
      <ScreenHeader
        transparent
        title={site.depthLabel}
        subtitle={site.name}
        leftSlot={
          <View style={styles.brandBadge}>
            <SpriteImage source={assets.logo} size={30} />
          </View>
        }
        rightSlot={
          <View style={styles.balance}>
            <Gem size={16} color={theme.colors.accent.teal} strokeWidth={2.4} />
            <Text style={styles.balanceText}>{formatNumber(progress.moonstones)}</Text>
          </View>
        }
      />

      <Animated.View
        pointerEvents="none"
        style={[styles.hero, { opacity: heroFade }]}>
        <View style={styles.heroGlow} />
        <SpriteImage source={assets.sprite1} size={118} />
        <View style={styles.diver}>
          <SpriteImage source={assets.sprite5} size={86} />
        </View>
      </Animated.View>

      <Animated.View
        pointerEvents="box-none"
        style={[
          styles.sheet,
          { opacity: sheetFade, transform: [{ translateY: sheetRise }] },
        ]}>
        <Text style={styles.title}>JEWELS SALVAGE</Text>
        <Text style={styles.tagline}>SCAN THE RUINS · RECOVER THE MOONLIGHT</Text>

        {showStats ? (
          <View style={styles.statsRow}>
            {showMoonstones ? (
              <View style={styles.statSlot}>
                <StatCard
                  Icon={Gem}
                  value={formatNumber(progress.moonstones)}
                  label="MOONSTONES"
                  valueColor={theme.colors.accent.teal}
                />
              </View>
            ) : null}
            {showFragments ? (
              <View style={styles.statSlot}>
                <StatCard
                  Icon={Puzzle}
                  value={fragments + '/' + FRAGMENTS_PER_ARTIFACT}
                  label="FRAGMENTS"
                  valueColor={theme.colors.accent.blue}
                />
              </View>
            ) : null}
            {showBest ? (
              <View style={styles.statSlot}>
                <StatCard
                  Icon={Trophy}
                  value={formatNumber(progress.bestScore)}
                  label="BEST DIVE"
                  valueColor={theme.colors.accent.warn}
                />
              </View>
            ) : null}
          </View>
        ) : (
          <Text style={styles.emptyState}>
            NO ARTIFACT RESTORED YET · DIVE TO BEGIN THE CRATE
          </Text>
        )}

        <View style={styles.legend}>
          {SALVAGE_LEGEND.map(item => (
            <View key={item.key} style={styles.legendItem}>
              <View style={styles.legendWrap}>
                <SpriteImage source={item.source} size={24} />
              </View>
              <Text style={styles.legendLabel} numberOfLines={1}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.assistRow}>
          <View style={styles.assistCopy}>
            <Text style={styles.assistLabel}>SONAR ASSIST</Text>
            <Text style={styles.assistHint}>
              {progress.assistOn
                ? 'ADJACENCY NUMBERS SHOWN'
                : 'BLIND SALVAGE · +25% VALUE'}
            </Text>
          </View>
          <ChipToggle
            options={['ON', 'OFF']}
            value={progress.assistOn ? 'ON' : 'OFF'}
            onChange={handleAssist}
          />
        </View>

        <Text style={styles.hint}>
          TAP A CELL TO SCAN · FAR CELLS COST MORE AIR
        </Text>

        <PrimaryButton label="START DIVE" Icon={Waves} onPress={onStartDive} />
      </Animated.View>
    </AuroraBackground>
  );
}

const styles = StyleSheet.create({
  brandBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(82,224,196,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(82,224,196,0.20)',
  },
  balance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 34,
    paddingHorizontal: 12,
    borderRadius: 17,
    backgroundColor: theme.colors.ui.glass,
    borderWidth: 1,
    borderColor: theme.colors.ui.borderAccent,
  },
  balanceText: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 18,
    color: theme.colors.text.primary,
    fontVariant: ['tabular-nums'],
  },
  hero: {
    flex: 1,
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: theme.colors.accent.teal,
    opacity: 0.14,
  },
  diver: { position: 'absolute', left: 28, bottom: 10 },
  sheet: {
    borderTopLeftRadius: theme.radius.sheet,
    borderTopRightRadius: theme.radius.sheet,
    backgroundColor: 'rgba(10,16,40,0.90)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.10)',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 22,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 3.2,
    lineHeight: 36,
    color: theme.colors.text.primary,
  },
  tagline: {
    marginTop: 4,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 1.8,
    lineHeight: 15,
    color: theme.colors.text.secondary,
  },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 14 },
  statSlot: { flex: 1 },
  emptyState: {
    marginTop: 14,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.4,
    lineHeight: 15,
    color: theme.colors.text.muted,
  },
  legend: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.ui.border,
    backgroundColor: theme.colors.ui.glass,
  },
  legendItem: { alignItems: 'center', width: 60 },
  legendWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(65,105,225,0.12)',
  },
  legendLabel: {
    marginTop: 4,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.6,
    lineHeight: 10,
    color: theme.colors.text.muted,
  },
  assistRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  assistCopy: { flexShrink: 1, paddingRight: 10 },
  assistLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 2,
    lineHeight: 14,
    color: theme.colors.text.muted,
  },
  assistHint: {
    marginTop: 3,
    fontSize: 9.5,
    fontWeight: '600',
    letterSpacing: 0.8,
    lineHeight: 12,
    color: theme.colors.accent.teal,
  },
  hint: {
    marginTop: 12,
    marginBottom: 10,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
    lineHeight: 14,
    color: theme.colors.text.muted,
  },
});

export default MenuScreen;

import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Gem, Puzzle, RotateCcw, Target, Wind } from 'lucide-react-native';

import assets from '../assets';
import AuroraBackground from '../components/AuroraBackground';
import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import SecondaryButton from '../components/SecondaryButton';
import SpriteImage from '../components/SpriteImage';
import StatCard from '../components/StatCard';
import { FRAGMENTS_PER_ARTIFACT, SCORE_COUNT_MS } from '../constants/config';
import theme from '../constants/theme';
import { DIVE_SITES } from '../game/diveSites';
import { DiveSummary } from '../game/scanEngine';
import useProgress from '../hooks/useProgress';
import { formatNumber } from '../utils/format';

type Props = {
  summary: DiveSummary;
  onDiveAgain: () => void;
  onMenu: () => void;
};

const SPARKS = [
  { left: 28, delay: 0 },
  { left: 92, delay: 90 },
  { left: 156, delay: 40 },
  { left: 218, delay: 150 },
  { left: 268, delay: 70 },
  { left: 312, delay: 120 },
];

function titleFor(summary: DiveSummary): { text: string; color: string } {
  if (summary.outcome === 'restored') {
    return { text: 'ARTIFACT RESTORED', color: theme.colors.accent.teal };
  }
  if (summary.outcome === 'depleted') {
    return { text: 'OXYGEN DEPLETED', color: theme.colors.accent.danger };
  }
  return { text: 'SURFACED EARLY', color: theme.colors.accent.warn };
}

function leadFor(summary: DiveSummary): string {
  if (summary.outcome === 'restored') {
    return 'THE ' + summary.artifact + ' IS WHOLE AGAIN';
  }
  if (summary.outcome === 'depleted') {
    return 'THE TANK RAN DRY AT ' + summary.scans + ' SCANS';
  }
  return (
    'YOU BROKE FOR THE SURFACE WITH ' + summary.fragments + ' FRAGMENTS'
  );
}

function GameOverScreen({ summary, onDiveAgain, onMenu }: Props) {
  const progress = useProgress();
  const title = titleFor(summary);

  const rise = useRef(new Animated.Value(28)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const sparkRefs = useRef(SPARKS.map(() => new Animated.Value(0))).current;
  const [shownScore, setShownScore] = useState(0);

  const won = summary.outcome === 'restored';
  const nextSite = DIVE_SITES[Math.min(summary.siteIndex + 1, DIVE_SITES.length - 1)];
  const unlockedNew = won && nextSite.index !== summary.siteIndex;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 380, useNativeDriver: true }),
      Animated.spring(rise, {
        toValue: 0,
        tension: 180,
        friction: 11,
        useNativeDriver: true,
      }),
      ...(won
        ? sparkRefs.map((value, i) =>
            Animated.timing(value, {
              toValue: 1,
              duration: 700,
              delay: SPARKS[i].delay,
              useNativeDriver: true,
            }),
          )
        : []),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [fade, rise, sparkRefs, won]);

  useEffect(() => {
    const target = summary.score;
    if (target <= 0) {
      setShownScore(0);
      return undefined;
    }
    const steps = 30;
    let step = 0;
    const id = setInterval(() => {
      step += 1;
      setShownScore(Math.round((target * step) / steps));
      if (step >= steps) {
        clearInterval(id);
      }
    }, Math.max(16, Math.round(SCORE_COUNT_MS / steps)));
    return () => clearInterval(id);
  }, [summary.score]);

  const cards: React.ReactNode[] = [];
  if (summary.moonstones > 0) {
    cards.push(
      <StatCard
        key="moon"
        Icon={Gem}
        value={formatNumber(summary.moonstones)}
        label="MOONSTONES"
        valueColor={theme.colors.accent.teal}
      />,
    );
  }
  if (summary.fragments > 0) {
    cards.push(
      <StatCard
        key="frag"
        Icon={Puzzle}
        value={summary.fragments + '/' + FRAGMENTS_PER_ARTIFACT}
        label="FRAGMENTS"
        valueColor={theme.colors.accent.blue}
      />,
    );
  }
  if (summary.oxygenLeft > 0) {
    cards.push(
      <StatCard
        key="air"
        Icon={Wind}
        value={String(summary.oxygenLeft)}
        label="AIR LEFT"
        valueColor={theme.colors.accent.warn}
      />,
    );
  }
  if (summary.scans > 0) {
    cards.push(
      <StatCard
        key="eff"
        Icon={Target}
        value={summary.efficiency + '%'}
        label="EFFICIENCY"
        valueColor={theme.colors.space.nebula}
      />,
    );
  }

  // A lone pill looks orphaned, so a row is only drawn from two cards upward.
  const rows: React.ReactNode[][] = [];
  if (cards.length === 4) {
    rows.push(cards.slice(0, 2), cards.slice(2, 4));
  } else if (cards.length >= 2) {
    rows.push(cards);
  }

  return (
    <AuroraBackground variant="result">
      <ScreenHeader
        title="DIVE REPORT"
        subtitle={summary.siteName}
        rightSlot={
          <View style={styles.balance}>
            <Gem size={16} color={theme.colors.accent.teal} strokeWidth={2.4} />
            <Text style={styles.balanceText}>{formatNumber(progress.moonstones)}</Text>
          </View>
        }
      />

      {won ? (
        <View style={styles.sparks} pointerEvents="none">
          {SPARKS.map((spark, i) => (
            <Animated.View
              key={'spark-' + i}
              style={[
                styles.spark,
                {
                  left: spark.left,
                  opacity: sparkRefs[i].interpolate({
                    inputRange: [0, 0.25, 1],
                    outputRange: [0, 0.8, 0],
                  }),
                  transform: [
                    {
                      translateY: sparkRefs[i].interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -70],
                      }),
                    },
                  ],
                },
              ]}>
              <SpriteImage source={assets.sprite1} size={16} />
            </Animated.View>
          ))}
        </View>
      ) : null}

      <View style={styles.body}>
        <Text style={[styles.title, { color: title.color, textShadowColor: title.color }]}>
          {title.text}
        </Text>
        <Text style={styles.lead}>{leadFor(summary)}</Text>

        <Animated.View
          pointerEvents="box-none"
          style={[
            styles.card,
            { opacity: fade, transform: [{ translateY: rise }] },
          ]}>
          <Text style={styles.scoreCaption}>DIVE SCORE</Text>
          <Text style={styles.score}>{formatNumber(shownScore)}</Text>

          {rows.map((row, i) => (
            <View key={'row-' + i} style={styles.statsRow}>
              {row.map((card, j) => (
                <View key={'slot-' + i + '-' + j} style={styles.statSlot}>
                  {card}
                </View>
              ))}
            </View>
          ))}

          {won ? (
            <View style={styles.artifactRow}>
              <SpriteImage source={assets.sprite2} size={34} />
              <SpriteImage source={assets.sprite1} size={34} />
              <Text style={styles.unlockText} numberOfLines={2}>
                {unlockedNew
                  ? nextSite.depthLabel + ' · ' + nextSite.name + ' UNLOCKED'
                  : 'EVERY SITE RECOVERED · DIVE ANY OF THEM AGAIN'}
              </Text>
            </View>
          ) : (
            <Text style={styles.carryText}>
              FRAGMENTS STAY IN YOUR CRATE · DIVE THIS SITE AGAIN
            </Text>
          )}
        </Animated.View>
      </View>

      <View style={styles.ctaBlock}>
        <PrimaryButton label="DIVE AGAIN" Icon={RotateCcw} onPress={onDiveAgain} />
        <View style={styles.secondary}>
          <SecondaryButton label="MENU" onPress={onMenu} height={48} />
        </View>
      </View>
    </AuroraBackground>
  );
}

const styles = StyleSheet.create({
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
  // Anchored low on purpose: decor must never travel across the letters of
  // the result heading, which sits in the upper half of the body block.
  sparks: { position: 'absolute', left: 0, right: 0, bottom: 160, height: 90 },
  spark: { position: 'absolute', bottom: 0 },
  body: { flex: 1, justifyContent: 'center', paddingHorizontal: 20 },
  title: {
    textAlign: 'center',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 2.6,
    lineHeight: 38,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  lead: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.4,
    lineHeight: 15,
    color: theme.colors.text.secondary,
  },
  card: {
    marginTop: 20,
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(10,16,40,0.90)',
    padding: 18,
  },
  scoreCaption: {
    textAlign: 'center',
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2.4,
    lineHeight: 14,
    color: theme.colors.text.muted,
  },
  score: {
    textAlign: 'center',
    marginTop: 2,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: 1,
    lineHeight: 52,
    color: theme.colors.text.primary,
    fontVariant: ['tabular-nums'],
  },
  statsRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  statSlot: { flex: 1 },
  artifactRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.ui.borderAccent,
    backgroundColor: 'rgba(82,224,196,0.10)',
  },
  unlockText: {
    flex: 1,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.2,
    lineHeight: 14,
    color: theme.colors.accent.teal,
  },
  carryText: {
    marginTop: 14,
    textAlign: 'center',
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.2,
    lineHeight: 14,
    color: theme.colors.text.muted,
  },
  ctaBlock: { paddingHorizontal: 20, paddingBottom: 22 },
  secondary: { marginTop: 10 },
});

export default GameOverScreen;

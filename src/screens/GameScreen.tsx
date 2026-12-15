import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, StyleSheet, Text, View } from 'react-native';
import { Puzzle } from 'lucide-react-native';

import assets from '../assets';
import AuroraBackground from '../components/AuroraBackground';
import FragmentTray from '../components/FragmentTray';
import OxygenGauge from '../components/OxygenGauge';
import PauseOverlay from '../components/PauseOverlay';
import PrimaryButton from '../components/PrimaryButton';
import RuinBoard from '../components/RuinBoard';
import ScreenHeader, { HeaderIconButton } from '../components/ScreenHeader';
import SecondaryButton from '../components/SecondaryButton';
import {
  FRAGMENTS_PER_ARTIFACT,
  SCAN_BASE,
  SCAN_PER_STEP,
} from '../constants/config';
import {
  ACTION_BAR_BOTTOM,
  ACTION_BAR_H,
  GAME_BOTTOM_INSET,
  SECONDARY_ROW_BOTTOM,
  SECONDARY_ROW_H,
} from '../constants/layout';
import theme from '../constants/theme';
import { DiveSummary } from '../game/scanEngine';
import useDive from '../hooks/useDive';
import useIdleCommit from '../hooks/useIdleCommit';
import { formatNumber } from '../utils/format';

type Props = {
  attempt: number;
  onGameOver: (summary: DiveSummary) => void;
  onMenu: () => void;
};

const ADJACENT_COST = SCAN_BASE + SCAN_PER_STEP;

function GameScreen({ attempt, onGameOver, onMenu }: Props) {
  const { state, busy, scan, assemble, surface, abandon } = useDive(attempt, onGameOver);
  const [paused, setPaused] = useState(false);

  const boardScale = useRef(new Animated.Value(0.94)).current;
  const boardFade = useRef(new Animated.Value(0)).current;
  const assemblePulse = useRef(new Animated.Value(1)).current;
  const pulsedAt = useRef(-1);

  const playing = state.status === 'playing';
  const ready = state.fragments >= FRAGMENTS_PER_ARTIFACT;
  const assembling = state.status === 'restored';

  const idle = useIdleCommit({ active: playing && !paused, onCommit: surface });
  const poke = idle.poke;

  useEffect(() => {
    const entrance = Animated.parallel([
      Animated.timing(boardFade, { toValue: 1, duration: 320, useNativeDriver: true }),
      Animated.spring(boardScale, {
        toValue: 1,
        tension: 180,
        friction: 11,
        useNativeDriver: true,
      }),
    ]);
    entrance.start();
    return () => entrance.stop();
  }, [boardFade, boardScale]);

  // One-shot pulse the moment the fourth fragment lands. Runs twice, then stops.
  useEffect(() => {
    if (!ready || pulsedAt.current === state.scans) {
      return;
    }
    pulsedAt.current = state.scans;
    const beat = () =>
      Animated.sequence([
        Animated.timing(assemblePulse, {
          toValue: 1.04,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(assemblePulse, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]);
    const pulse = Animated.sequence([beat(), beat()]);
    pulse.start();
    return () => pulse.stop();
  }, [assemblePulse, ready, state.scans]);

  const handleScan = useCallback(
    (index: number) => {
      poke();
      scan(index);
    },
    [poke, scan],
  );

  const handlePause = useCallback(() => setPaused(current => !current), []);
  const handleResume = useCallback(() => setPaused(false), []);

  const handleAssemble = useCallback(() => {
    setPaused(false);
    assemble();
  }, [assemble]);

  const handleSurface = useCallback(() => {
    setPaused(false);
    surface();
  }, [surface]);

  // Leaving for the Menu is scored as SURFACED EARLY: everything recovered is
  // banked before the screen goes away.
  const handleMenu = useCallback(() => {
    setPaused(false);
    abandon();
    onMenu();
  }, [abandon, onMenu]);

  // System Back holds the dive instead of popping to an empty back stack.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setPaused(current => !current);
      return true;
    });
    return () => sub.remove();
  }, []);

  const streakMult = state.streak >= 5 ? 3 : state.streak >= 3 ? 2 : 1;

  return (
    <AuroraBackground variant="game">
      <ScreenHeader
        title={state.siteLabel}
        subtitle={state.siteName}
        leftSlot={
          <HeaderIconButton
            icon={assets.iconHome}
            onPress={handleMenu}
            accessibilityLabel="Back to menu"
          />
        }
        rightSlot={
          <HeaderIconButton
            icon={assets.iconPause}
            onPress={handlePause}
            accessibilityLabel="Hold the dive"
          />
        }
      />

      <View style={styles.hud}>
        <OxygenGauge value={state.oxygen} max={state.oxygenMax} />
        <View style={styles.miniRow}>
          <Text style={styles.mini}>SCANS {state.scans}</Text>
          <Text style={styles.miniDot}>·</Text>
          <Text style={[styles.mini, streakMult > 1 ? styles.miniHot : null]}>
            STREAK ×{streakMult}
          </Text>
          <Text style={styles.miniDot}>·</Text>
          <Text style={styles.mini}>SCORE {formatNumber(state.score)}</Text>
          <Text style={styles.miniDot}>·</Text>
          <Text style={styles.mini}>STEP {ADJACENT_COST}</Text>
        </View>
      </View>

      <View style={styles.boardArea}>
        <Animated.View
          pointerEvents="box-none"
          style={{ opacity: boardFade, transform: [{ scale: boardScale }] }}>
          <RuinBoard state={state} locked={busy || !playing} onScan={handleScan} />
        </Animated.View>
      </View>

      <Text style={styles.hint}>
        TAP A SEALED CELL TO SCAN IT · FARTHER = MORE AIR
      </Text>

      <View style={styles.tray}>
        <FragmentTray
          artifactName={state.artifact}
          filled={state.fragments}
          assembling={assembling}
        />
      </View>

      <View style={styles.spacer} />

      <View style={styles.actionBar}>
        <Animated.View
          pointerEvents="box-none"
          style={[styles.actionInner, { transform: [{ scale: assemblePulse }] }]}>
          <PrimaryButton
            label={ready ? 'ASSEMBLE' : 'ASSEMBLE ' + state.fragments + '/4'}
            Icon={Puzzle}
            variant="teal"
            height={56}
            disabled={!ready || !playing}
            onPress={handleAssemble}
          />
        </Animated.View>
      </View>

      <View style={styles.secondaryRow}>
        <View style={styles.secondarySlot}>
          <SecondaryButton label="SURFACE" onPress={handleSurface} tone="warn" />
        </View>
        <View style={styles.secondarySlot}>
          <SecondaryButton label="MENU" onPress={handleMenu} />
        </View>
      </View>

      <PauseOverlay
        visible={paused && playing}
        oxygen={state.oxygen}
        oxygenMax={state.oxygenMax}
        moonstones={state.moonstones}
        fragments={state.fragments}
        fragmentsNeeded={FRAGMENTS_PER_ARTIFACT}
        onResume={handleResume}
        onSurface={handleSurface}
        onMenu={handleMenu}
      />
    </AuroraBackground>
  );
}

const styles = StyleSheet.create({
  hud: { height: 62, marginTop: 8, paddingHorizontal: 16, justifyContent: 'center' },
  miniRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  mini: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1,
    lineHeight: 13,
    color: theme.colors.text.secondary,
    fontVariant: ['tabular-nums'],
  },
  miniHot: { color: theme.colors.accent.teal },
  miniDot: { fontSize: 10.5, lineHeight: 13, color: theme.colors.text.muted },
  boardArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  hint: {
    height: 20,
    textAlign: 'center',
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 0.8,
    lineHeight: 14,
    color: theme.colors.text.muted,
  },
  tray: { height: 60, marginTop: 8, marginHorizontal: 16 },
  spacer: { height: GAME_BOTTOM_INSET },
  actionBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: ACTION_BAR_BOTTOM,
    height: ACTION_BAR_H,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(10,16,40,0.92)',
    padding: 2,
    justifyContent: 'center',
  },
  actionInner: { width: '100%' },
  secondaryRow: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: SECONDARY_ROW_BOTTOM,
    height: SECONDARY_ROW_H,
    flexDirection: 'row',
    gap: 10,
  },
  secondarySlot: { flex: 1 },
});

export default GameScreen;

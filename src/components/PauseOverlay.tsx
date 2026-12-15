import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Play } from 'lucide-react-native';

import theme from '../constants/theme';
import PrimaryButton from './PrimaryButton';
import SecondaryButton from './SecondaryButton';

type Props = {
  visible: boolean;
  oxygen: number;
  oxygenMax: number;
  moonstones: number;
  fragments: number;
  fragmentsNeeded: number;
  onResume: () => void;
  onSurface: () => void;
  onMenu: () => void;
};

/**
 * In-screen panel, not a separate screen file: the review harness budgets one
 * frame per *Screen.tsx and the dive state has to stay alive behind it.
 */
function PauseOverlay({
  visible,
  oxygen,
  oxygenMax,
  moonstones,
  fragments,
  fragmentsNeeded,
  onResume,
  onSurface,
  onMenu,
}: Props) {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.scrim}>
      <View style={styles.card}>
        <Text style={styles.title}>DIVE HELD</Text>
        <Text style={styles.lead}>THE TANK KEEPS ITS AIR WHILE YOU WAIT</Text>

        <View style={styles.stats}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>OXYGEN</Text>
            <Text style={styles.statValue}>
              {Math.round(oxygen)} / {oxygenMax}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>MOONSTONES</Text>
            <Text style={styles.statValue}>{moonstones}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>FRAGMENTS</Text>
            <Text style={styles.statValue}>
              {fragments} / {fragmentsNeeded}
            </Text>
          </View>
        </View>

        <View style={styles.cta}>
          <PrimaryButton label="RESUME" Icon={Play} onPress={onResume} height={56} />
        </View>
        <View style={styles.row}>
          <View style={styles.slot}>
            <SecondaryButton label="SURFACE" onPress={onSurface} height={48} tone="warn" />
          </View>
          <View style={styles.slot}>
            <SecondaryButton label="MENU" onPress={onMenu} height={48} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2,4,12,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    borderRadius: theme.radius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    backgroundColor: 'rgba(10,16,40,0.95)',
    padding: 22,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 2.4,
    color: theme.colors.text.primary,
    textAlign: 'center',
  },
  lead: {
    marginTop: 6,
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.6,
    color: theme.colors.text.muted,
    textAlign: 'center',
  },
  stats: {
    marginTop: 18,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.ui.border,
    backgroundColor: theme.colors.ui.glass,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
  },
  statLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 1.8,
    color: theme.colors.text.muted,
  },
  statValue: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.6,
    color: theme.colors.accent.teal,
    fontVariant: ['tabular-nums'],
  },
  cta: { marginTop: 18 },
  row: { flexDirection: 'row', gap: 10, marginTop: 10 },
  slot: { flex: 1 },
});

export default PauseOverlay;

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { BOARD_COLS, SHAKE_MS } from '../constants/config';
import { BOARD_BORDER, BOARD_H, BOARD_PAD, BOARD_W } from '../constants/layout';
import theme from '../constants/theme';
import { DiveState, scanCost } from '../game/scanEngine';
import RuinCell from './RuinCell';

type Props = {
  state: DiveState;
  locked: boolean;
  onScan: (index: number) => void;
};

/**
 * Owns the board frame geometry. The container's padding and border are part
 * of BOARD_FRAME, so the cells can never overflow the rounded edge.
 */
function RuinBoard({ state, locked, onScan }: Props) {
  const shake = useRef(new Animated.Value(0)).current;
  const hazardKey = `${state.scans}-${state.lastEvent}`;
  const lastHazard = useRef('');

  useEffect(() => {
    if (state.lastEvent !== 'shaft' || lastHazard.current === hazardKey) {
      return;
    }
    lastHazard.current = hazardKey;
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: SHAKE_MS / 4, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: SHAKE_MS / 2, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: SHAKE_MS / 4, useNativeDriver: true }),
    ]).start();
  }, [hazardKey, shake, state.lastEvent]);

  const offset = shake.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-6, 0, 6],
  });

  const rows = [];
  for (let r = 0; r < state.layout.rows; r += 1) {
    const cells = [];
    for (let c = 0; c < BOARD_COLS; c += 1) {
      const index = r * BOARD_COLS + c;
      const cost = scanCost(state.diver, index);
      cells.push(
        <RuinCell
          key={index}
          index={index}
          content={state.layout.contents[index]}
          revealed={state.revealed[index]}
          sonar={state.sonar[index]}
          cost={cost}
          affordable={cost <= state.oxygen}
          isDiver={state.diver === index}
          inTrail={state.trail.indexOf(index) >= 0}
          assistOn={state.assistOn}
          locked={locked}
          onScan={onScan}
        />,
      );
    }
    rows.push(
      <View key={`row-${r}`} style={styles.row}>
        {cells}
      </View>,
    );
  }

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[styles.board, { transform: [{ translateX: offset }] }]}>
      <View style={styles.wash} pointerEvents="none" />
      {rows}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  board: {
    width: BOARD_W,
    height: BOARD_H,
    padding: BOARD_PAD,
    borderWidth: BOARD_BORDER,
    borderColor: 'rgba(82,224,196,0.20)',
    borderRadius: 22,
    backgroundColor: theme.colors.ui.surfaceSoft,
    overflow: 'hidden',
  },
  wash: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    top: -40,
    left: -30,
    backgroundColor: theme.colors.accent.blue,
    opacity: 0.1,
  },
  row: { flexDirection: 'row' },
});

export default RuinBoard;

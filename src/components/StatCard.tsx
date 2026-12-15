import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';

import theme from '../constants/theme';

type Props = {
  Icon: LucideIcon;
  value: string;
  label: string;
  valueColor: string;
};

/**
 * Lucide icons only — every glyph sits on the same fixed canvas, so a row of
 * cards is visually even. AI PNG sprites each carry their own object aspect
 * ratio and would render at three different visual sizes.
 *
 * Renders null when there is nothing to show: an empty rounded box reads as a
 * broken skeleton loader.
 */
function StatCard({ Icon, value, label, valueColor }: Props) {
  if (!value || value === '0') {
    return null;
  }

  return (
    <View style={[styles.card, { borderColor: valueColor + '55' }]}>
      <View style={[styles.iconWrap, { backgroundColor: valueColor + '1F' }]}>
        <Icon size={22} color={valueColor} strokeWidth={2.4} />
      </View>
      <Text style={[styles.value, { color: valueColor }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // width:'100%' and NOT flex:1 — the parent slot is already flex:1 in a row,
  // and flex inside flex collapses the card to a sliver on Android.
  card: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    backgroundColor: theme.colors.ui.surfaceSoft,
    alignItems: 'center',
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    marginTop: 8,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
    fontVariant: ['tabular-nums'],
  },
  label: {
    marginTop: 2,
    fontSize: 9.5,
    fontWeight: '600',
    letterSpacing: 1.4,
    color: theme.colors.text.muted,
  },
});

export default React.memo(StatCard);

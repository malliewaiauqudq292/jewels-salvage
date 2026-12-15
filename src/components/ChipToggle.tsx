import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import theme from '../constants/theme';

type Props = {
  options: string[];
  value: string;
  onChange: (next: string) => void;
};

/** Segmented control — every chip is an explicitly sized 40 dp tap target. */
function ChipToggle({ options, value, onChange }: Props) {
  return (
    <View style={styles.row}>
      {options.map(option => {
        const active = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            accessibilityRole="button"
            accessibilityLabel={option}
            accessibilityState={{ selected: active }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.chip, active ? styles.chipActive : null]}>
            <Text style={[styles.text, active ? styles.textActive : null]}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  chip: {
    width: 78,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.ui.border,
    backgroundColor: theme.colors.ui.glass,
  },
  chipActive: {
    borderColor: theme.colors.accent.blue,
    backgroundColor: 'rgba(65,105,225,0.22)',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    lineHeight: 16,
    color: theme.colors.text.muted,
  },
  textActive: { color: theme.colors.text.primary },
});

export default ChipToggle;

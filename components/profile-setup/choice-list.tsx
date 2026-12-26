import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Option } from '@/constants/profile-options';
import { Colors } from '@/constants/theme';

interface ChoiceListProps {
  label: string;
  options: Option[];
  selected: string | null;
  onSelect: (value: string) => void;
}

export function ChoiceList({ label, options, selected, onSelect }: ChoiceListProps) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text style={styles.label}>{label}</Text>
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={option.value}
            role="radio"
            aria-checked={isSelected}
            accessibilityLabel={option.label}
            onPress={() => onSelect(option.value)}
            {...pressWithSpace(() => onSelect(option.value))}
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
          >
            <Text style={[styles.optionText, isSelected && styles.selectedText]}>{option.label}</Text>
            {/* The tick shows the choice to people who cannot tell the colours apart */}
            {isSelected ? <MaterialCommunityIcons name="check" size={22} color={Colors.light.tint} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** On the web, React Native lets the space bar press only buttons, but people expect it to work on choices too. */
function pressWithSpace(onPress: () => void) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      if (event.key !== ' ') return;
      event.preventDefault();
      onPress();
    },
  };
}

const styles = StyleSheet.create({
  label: { fontSize: 14, color: Colors.light.mutedText },
  option: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.line,
  },
  pressed: { opacity: 0.6 },
  optionText: { fontSize: 20, color: Colors.light.text },
  selectedText: { color: Colors.light.tint, fontWeight: '600' },
});

import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/theme';

interface PrimaryButtonProps {
  label: string;
  isBusy?: boolean;
  onPress: () => void;
}

export function PrimaryButton({ label, isBusy = false, onPress }: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-busy={isBusy}
      disabled={isBusy}
      onPress={onPress}
      style={({ pressed }) => [styles.button, (pressed || isBusy) && styles.dimmed]}
    >
      {isBusy ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.label}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    paddingHorizontal: 24,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.light.tint,
  },
  dimmed: { opacity: 0.8 },
  label: { fontSize: 16, fontWeight: '600', color: '#ffffff' },
});

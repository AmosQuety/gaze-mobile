import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Colors } from '@/constants/theme';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
}

export function TextField({ label, ...inputProps }: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        {...inputProps}
        accessibilityLabel={label}
        placeholderTextColor={Colors.light.mutedText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={[styles.input, inputProps.multiline && styles.multiline, isFocused && styles.focused]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, gap: 4 },
  label: { fontSize: 14, color: Colors.light.mutedText },
  input: {
    minHeight: 48,
    minWidth: 0,
    width: '100%',
    fontSize: 20,
    color: Colors.light.text,
    borderBottomWidth: 2,
    borderBottomColor: Colors.light.fieldLine,
    // The purple line shows the focus instead of the browser's own outline
    outlineStyle: 'solid',
    outlineWidth: 0,
  },
  multiline: { minHeight: 112, paddingVertical: 8, lineHeight: 28, textAlignVertical: 'top' },
  focused: { borderBottomColor: Colors.light.tint },
});

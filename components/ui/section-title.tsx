import React from 'react';
import { Text, TextProps } from 'react-native';

interface SectionTitleProps extends TextProps {
  title: string;
  subtitle?: string;
}

export function SectionTitle({ title, subtitle, style, ...props }: SectionTitleProps) {
  return (
    <Text style={[{ marginBottom: 12 }, style]} {...props}>
      <Text style={{ fontSize: 18, fontWeight: '700', color: '#111111' }}>{title}</Text>
      {subtitle ? (
        <Text style={{ fontSize: 13, color: '#7a7a7a', marginTop: 4 }}>
          {'\n'}
          {subtitle}
        </Text>
      ) : null}
    </Text>
  );
}

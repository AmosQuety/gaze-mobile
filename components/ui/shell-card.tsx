import React from 'react';
import { View, ViewProps } from 'react-native';

interface ShellCardProps extends ViewProps {
  children: React.ReactNode;
}

export function ShellCard({ children, style, ...props }: ShellCardProps) {
  return (
    <View
      style={[
        {
          borderRadius: 24,
          backgroundColor: '#ffffff',
          borderWidth: 1,
          borderColor: '#f0ece8',
          padding: 20,
          shadowColor: '#000000',
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.05,
          shadowRadius: 16,
          elevation: 2,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

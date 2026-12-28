import React from 'react';
import { ScrollView, Text, View } from 'react-native';

import { ShellCard } from '@/components/ui/shell-card';

export default function ExploreScreen() {
  return (
    <ScrollView
      contentContainerStyle={{
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        padding: 24,
        paddingBottom: 40,
        gap: 16,
      }}
    >
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: '#111111' }}>Discovery</Text>
        <Text style={{ fontSize: 14, color: '#7a7a7a' }}>
          A calm, intent-focused discovery experience for the MVP.
        </Text>
      </View>

      <ShellCard>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#111111' }}>Upcoming discovery engine</Text>
        <Text style={{ marginTop: 8, fontSize: 14, lineHeight: 20, color: '#5d5d5d' }}>
          Swipe logic, match generation, and preference filtering will be introduced in later phases.
        </Text>
      </ShellCard>

      <ShellCard>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#111111' }}>MVP pillars</Text>
        <View style={{ marginTop: 12, gap: 8 }}>
          {['Profile completeness', 'Safe image handling', 'Gentle onboarding'].map((item) => (
            <Text key={item} style={{ fontSize: 14, color: '#4b4b4b' }}>
              • {item}
            </Text>
          ))}
        </View>
      </ShellCard>
    </ScrollView>
  );
}

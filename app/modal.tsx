import { Link } from 'expo-router';
import React from 'react';
import { ScrollView, Text, View } from 'react-native';

import { ShellCard } from '@/components/ui/shell-card';

export default function ModalScreen() {
  return (
    <ScrollView contentContainerStyle={{ padding: 24, gap: 16, backgroundColor: '#f8f5f2' }}>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: '#111111' }}>Onboarding preview</Text>
        <Text style={{ fontSize: 14, color: '#7a7a7a' }}>
          This modal acts as the first touchpoint for the upcoming onboarding experience.
        </Text>
      </View>

      <ShellCard>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#111111' }}>Planned onboarding steps</Text>
        <View style={{ marginTop: 12, gap: 8 }}>
          {['AuthHub welcome', 'Profile setup', 'Lifestyle preferences', 'Photo upload'].map((item) => (
            <Text key={item} style={{ fontSize: 14, color: '#4b4b4b' }}>
              • {item}
            </Text>
          ))}
        </View>
      </ShellCard>

      <Link href="/" dismissTo>
        <Text style={{ color: '#7d33f2', fontWeight: '600', textAlign: 'center', marginTop: 8 }}>
          Return to home
        </Text>
      </Link>
    </ScrollView>
  );
}

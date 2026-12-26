import { Link } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { ShellCard } from '@/components/ui/shell-card';
import { useHealthStatus } from '@/hooks/use-health-status';
import { useMyProfile } from '@/hooks/use-my-profile';
import { appConfig } from '@/lib/env';
import { useAppStore } from '@/store/app-store';
import { useAuthStore } from '@/store/auth-store';

export default function HomeScreen() {
  const { onboardingComplete } = useAppStore();
  const signOut = useAuthStore((state) => state.signOut);
  const profile = useMyProfile();
  const { data, isLoading, error } = useHealthStatus();

  return (
    <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 40, gap: 16, backgroundColor: '#f8f5f2' }}>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 28, fontWeight: '700', color: '#111111' }}>Gaze</Text>
        <Text style={{ fontSize: 14, color: '#7a7a7a' }}>
          Intentional connection, thoughtfully designed.
        </Text>
      </View>

      <ShellCard>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#111111' }}>API connectivity</Text>
        <Text style={{ marginTop: 8, fontSize: 14, lineHeight: 20, color: '#5d5d5d' }}>
          The mobile app is now wired to the Quarkus backend for health checks and future profile/auth APIs.
        </Text>
        <View style={{ marginTop: 16, gap: 8 }}>
          <Text style={{ fontSize: 13, color: '#7a7a7a' }}>Environment: {appConfig.environment}</Text>
          <Text style={{ fontSize: 13, color: '#7a7a7a' }}>Backend: {isLoading ? 'Checking…' : error ? 'Unavailable' : data?.data.status ?? 'Unknown'}</Text>
          <Text style={{ fontSize: 13, color: '#7a7a7a' }}>Onboarding complete: {onboardingComplete ? 'yes' : 'no'}</Text>
          <Text style={{ fontSize: 13, color: '#7a7a7a' }}>Profile complete:{' '}
            {profile.isPending ? 'Checking…' : profile.error ? profile.error.message : profile.data.profileComplete ? 'yes' : 'no'}</Text>
        </View>
      </ShellCard>

      <ShellCard>
        <Text style={{ fontSize: 16, fontWeight: '700', color: '#111111' }}>Phase 1 scope</Text>
        <View style={{ marginTop: 12, gap: 8 }}>
          {[
            'Scaffolded Expo Router structure',
            'Added shared types and environment config',
            'Introduced a premium, minimal theme system',
            'Prepared the app store and placeholder screens',
          ].map((item) => (
            <Text key={item} style={{ fontSize: 14, color: '#4b4b4b' }}>
              • {item}
            </Text>
          ))}
        </View>
      </ShellCard>

      <Link href="/modal" asChild>
        <Text style={{ color: '#7d33f2', fontWeight: '600', textAlign: 'center', marginTop: 8 }}>
          Open the onboarding preview
        </Text>
      </Link>

      <Pressable
        accessibilityRole="button"
        onPress={() => void signOut()}
        style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ color: '#5d5d5d', fontWeight: '600' }}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

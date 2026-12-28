import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text } from 'react-native';

import { ShellCard } from '@/components/ui/shell-card';
import { useAuthStore } from '@/store/auth-store';

export default function LoginScreen() {
  const signIn = useAuthStore((state) => state.signIn);
  const notice = useAuthStore((state) => state.notice);
  const isSigningIn = useAuthStore((state) => state.isSigningIn);

  // Same column as the other screens: full width on a phone, a centred 480 px column on a wide screen
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#f8f5f2' }}
      contentContainerStyle={{
        flexGrow: 1,
        width: '100%',
        maxWidth: 480,
        alignSelf: 'center',
        padding: 24,
        justifyContent: 'center',
      }}
    >
      <ShellCard>
        <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '700', color: '#111111' }}>
          Welcome to Gaze
        </Text>
        <Text style={{ marginTop: 8, fontSize: 14, lineHeight: 20, color: '#5d5d5d' }}>
          Sign in or create an account to begin. You will continue in your browser with AuthHub, our sign-in service.
        </Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Continue with AuthHub"
          accessibilityState={{ busy: isSigningIn, disabled: isSigningIn }}
          disabled={isSigningIn}
          onPress={() => void signIn()}
          style={({ pressed }) => ({
            marginTop: 20,
            minHeight: 48,
            borderRadius: 999,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#7d33f2',
            opacity: pressed || isSigningIn ? 0.8 : 1,
          })}
        >
          {isSigningIn ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={{ color: '#ffffff', fontWeight: '700' }}>Continue with AuthHub</Text>
          )}
        </Pressable>

        {notice ? (
          <Text accessibilityLiveRegion="polite" style={{ marginTop: 14, fontSize: 14, color: '#5d5d5d' }}>
            {notice}
          </Text>
        ) : null}
      </ShellCard>
    </ScrollView>
  );
}

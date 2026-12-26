import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { ShellCard } from '@/components/ui/shell-card';
import { openAuthHubLogin } from '@/lib/auth';
import { useAuthStore } from '@/store/auth-store';

export default function LoginScreen() {
  const { isAuthenticated, isLoading, signInDemo, hydrate } = useAuthStore();
  const [status, setStatus] = useState('Ready to sign in');

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  if (isAuthenticated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#f8f5f2' }}>
        <Text style={{ fontSize: 24, fontWeight: '700', color: '#111111' }}>You are signed in</Text>
        <Text style={{ marginTop: 8, color: '#6f6f6f' }}>Session is available through the auth store.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, justifyContent: 'center', backgroundColor: '#f8f5f2' }}>
      <ShellCard>
        <Text style={{ fontSize: 24, fontWeight: '700', color: '#111111' }}>Welcome back</Text>
        <Text style={{ marginTop: 8, fontSize: 14, lineHeight: 20, color: '#6f6f6f' }}>
          Gaze uses AuthHub for secure identity and future tenant-aware authentication.
        </Text>

        <Pressable
          onPress={async () => {
            setStatus('Opening AuthHub');
            try {
              const result = await openAuthHubLogin();
              if (result.type === 'success') {
                await signInDemo();
                setStatus('Signed in successfully');
              } else {
                setStatus('Authentication was cancelled');
              }
            } catch (error) {
              setStatus(error instanceof Error ? error.message : 'Authentication failed');
            }
          }}
          style={{ marginTop: 20, backgroundColor: '#7d33f2', borderRadius: 999, paddingVertical: 14, alignItems: 'center' }}
        >
          {isLoading ? <ActivityIndicator color="#ffffff" /> : <Text style={{ color: '#ffffff', fontWeight: '700' }}>Continue with AuthHub</Text>}
        </Pressable>

        <Text style={{ marginTop: 14, fontSize: 13, color: '#7a7a7a' }}>{status}</Text>
      </ShellCard>
    </ScrollView>
  );
}

import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { Colors } from '@/constants/theme';
import { QueryProvider } from '@/providers/query-provider';
import { useAuthStore } from '@/store/auth-store';

void SplashScreen.preventAutoHideAsync();

// The screens have only light colours so far, so the app does not follow the phone's dark mode yet
const lightTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: Colors.light.background } };

export default function RootLayout() {
  const status = useAuthStore((state) => state.status);
  const restoreSession = useAuthStore((state) => state.restoreSession);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  // The splash screen stays up until we know which screen to show, so the login screen never flashes past
  useEffect(() => {
    if (status !== 'loading') SplashScreen.hide();
  }, [status]);

  if (status === 'loading') return null;

  return (
    <QueryProvider>
      <ThemeProvider value={lightTheme}>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="auth/callback" />
          <Stack.Protected guard={status === 'signedOut'}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
          <Stack.Protected guard={status === 'signedIn'}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="profile-setup" />
            <Stack.Screen name="photos" />
            <Stack.Screen name="review-photos" />
          </Stack.Protected>
        </Stack>
        <StatusBar style="dark" />
      </ThemeProvider>
    </QueryProvider>
  );
}

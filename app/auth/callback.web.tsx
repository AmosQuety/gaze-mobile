import { Redirect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useAuthStore } from '@/store/auth-store';

/** AuthHub sends the browser here after sign-in. */
export default function AuthCallback() {
  const finishWebSignIn = useAuthStore((state) => state.finishWebSignIn);
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    void finishWebSignIn().then(() => setIsFinished(true));
  }, [finishWebSignIn]);

  if (isFinished) return <Redirect href="/" />;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8f5f2' }}>
      <ActivityIndicator accessibilityLabel="Signing you in" color="#7d33f2" />
    </View>
  );
}

import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { ProblemMessage } from '@/components/ui/problem-message';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Colors } from '@/constants/theme';
import { useMyProfile } from '@/hooks/use-my-profile';
import { useAuthStore } from '@/store/auth-store';

/** Shown until the profile arrives, because it decides which screen comes next. */
export function ProfileLoading() {
  const { isError, isFetching, refetch } = useMyProfile();
  const signOut = useAuthStore((state) => state.signOut);

  if (!isError) {
    return (
      <View style={styles.screen}>
        <ActivityIndicator accessibilityLabel="Loading your profile" color={Colors.light.tint} />
      </View>
    );
  }
  return (
    <View style={styles.screen}>
      <ProblemMessage message="We could not load your profile. Check your connection and try again." />
      <PrimaryButton label="Try again" isBusy={isFetching} onPress={() => void refetch()} />
      <Pressable accessibilityRole="button" onPress={() => void signOut()} style={styles.signOut}>
        <Text style={styles.signOutText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    padding: 24,
  },
  signOut: { minHeight: 48, justifyContent: 'center' },
  signOutText: { fontSize: 16, color: Colors.light.mutedText },
});

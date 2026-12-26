import { Stack } from 'expo-router';
import React from 'react';

import { ProfileLoading } from '@/components/profile-loading';
import { useMyProfile } from '@/hooks/use-my-profile';

export default function ProfileSetupLayout() {
  const { data: profile } = useMyProfile();

  // The steps start from the saved answers, so they open only once those are here
  if (!profile) return <ProfileLoading />;
  return <Stack screenOptions={{ headerShown: false }} />;
}

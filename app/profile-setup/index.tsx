import { Redirect } from 'expo-router';
import React from 'react';

import { useMyProfile } from '@/hooks/use-my-profile';
import { firstUnfinishedStep } from '@/lib/profile';

export default function ProfileSetupStart() {
  const { data: profile } = useMyProfile();
  if (!profile) return null;
  return <Redirect href={profile.profileComplete ? '/(tabs)' : `/profile-setup/${firstUnfinishedStep(profile)}`} />;
}

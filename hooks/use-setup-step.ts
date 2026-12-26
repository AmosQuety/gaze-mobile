import { useRouter } from 'expo-router';
import { useState } from 'react';

import { useSaveProfile } from '@/hooks/use-my-profile';
import { ApiError } from '@/lib/api';
import { SETUP_STEPS, type MyProfile, type ProfileUpdate, type SetupStep } from '@/lib/profile';

/** What every setup step shares: show a problem, or save the answers and move on. */
export function useSetupStep(step: SetupStep) {
  const router = useRouter();
  const saveProfile = useSaveProfile();
  const [problem, setProblem] = useState<string | null>(null);

  function openNextStep(profile: MyProfile) {
    const nextStep = SETUP_STEPS[SETUP_STEPS.indexOf(step) + 1];
    if (nextStep) return router.push(`/profile-setup/${nextStep}`);
    // Goes back to the Home that is already open after an edit, instead of putting a second one on top
    if (profile.profileComplete) return router.dismissTo('/(tabs)');
    // An earlier step was skipped, and the start page finds it
    router.replace('/profile-setup');
  }

  function saveAndContinue(update: ProfileUpdate) {
    setProblem(null);
    saveProfile.mutate(update, {
      onSuccess: openNextStep,
      onError: (error) => {
        console.warn('Profile could not be saved', error);
        setProblem(describeSaveError(error));
      },
    });
  }

  return { problem, setProblem, saveAndContinue, isSaving: saveProfile.isPending };
}

function describeSaveError(error: Error): string {
  // Here the API says what is wrong with the answer, and trying again would not help
  if (error instanceof ApiError && error.code === 'VALIDATION_FAILED') return error.message;
  return 'We could not save this. Check your connection and try again.';
}

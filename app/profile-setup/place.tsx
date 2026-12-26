import React, { useState } from 'react';

import { ChoiceList } from '@/components/profile-setup/choice-list';
import { StepScreen } from '@/components/profile-setup/step-screen';
import { TextField } from '@/components/profile-setup/text-field';
import { DISTANCES_KM, RELATIONSHIP_GOALS } from '@/constants/profile-options';
import { useMyProfile } from '@/hooks/use-my-profile';
import { useSetupStep } from '@/hooks/use-setup-step';

export default function PlaceStep() {
  const { data: profile } = useMyProfile();
  const { problem, setProblem, saveAndContinue, isSaving } = useSetupStep('place');
  const [city, setCity] = useState(profile?.city ?? '');
  const [distance, setDistance] = useState(profile?.maxDistanceKm?.toString() ?? null);
  const [goal, setGoal] = useState(profile?.relationshipGoal ?? null);

  function handleContinue() {
    if (!city.trim()) return setProblem('Please tell us your city or town.');
    if (!distance) return setProblem('Please choose how far away someone can be.');
    if (!goal) return setProblem('Please choose what you are hoping for.');
    saveAndContinue({ city: city.trim(), maxDistanceKm: Number(distance), relationshipGoal: goal });
  }

  return (
    <StepScreen
      step="place"
      title="Where are you, and what are you hoping for?"
      hint="People will see your city, never your exact location."
      problem={problem}
      isSaving={isSaving}
      onContinue={handleContinue}
    >
      <TextField label="City or town" value={city} onChangeText={setCity} maxLength={100} autoCapitalize="words" />
      <ChoiceList label="How far away" options={DISTANCES_KM} selected={distance} onSelect={setDistance} />
      <ChoiceList label="I am hoping for" options={RELATIONSHIP_GOALS} selected={goal} onSelect={setGoal} />
    </StepScreen>
  );
}

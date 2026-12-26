import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ChoiceList } from '@/components/profile-setup/choice-list';
import { StepScreen } from '@/components/profile-setup/step-screen';
import { TextField } from '@/components/profile-setup/text-field';
import { GENDERS, INTERESTED_IN } from '@/constants/profile-options';
import { useMyProfile } from '@/hooks/use-my-profile';
import { useSetupStep } from '@/hooks/use-setup-step';
import { findAgeRangeProblem } from '@/lib/profile';

export default function MeetStep() {
  const { data: profile } = useMyProfile();
  const { problem, setProblem, saveAndContinue, isSaving } = useSetupStep('meet');
  const [gender, setGender] = useState(profile?.gender ?? null);
  const [interestedIn, setInterestedIn] = useState(profile?.interestedIn ?? null);
  const [youngest, setYoungest] = useState(profile?.agePreferenceMin?.toString() ?? '');
  const [oldest, setOldest] = useState(profile?.agePreferenceMax?.toString() ?? '');

  function handleContinue() {
    if (!gender) return setProblem('Please choose what describes you.');
    if (!interestedIn) return setProblem('Please choose who you would like to meet.');
    const ageProblem = findAgeRangeProblem(youngest, oldest);
    if (ageProblem) return setProblem(ageProblem);
    saveAndContinue({
      gender,
      interestedIn,
      agePreferenceMin: Number(youngest),
      agePreferenceMax: Number(oldest),
    });
  }

  return (
    <StepScreen
      step="meet"
      title="Who would you like to meet?"
      hint="You can change this whenever you like."
      problem={problem}
      isSaving={isSaving}
      onContinue={handleContinue}
    >
      <ChoiceList label="I am" options={GENDERS} selected={gender} onSelect={setGender} />
      <ChoiceList label="I would like to meet" options={INTERESTED_IN} selected={interestedIn} onSelect={setInterestedIn} />
      <View style={styles.ages}>
        <TextField label="From age" value={youngest} onChangeText={setYoungest} maxLength={3} inputMode="numeric" />
        <TextField label="To age" value={oldest} onChangeText={setOldest} maxLength={3} inputMode="numeric" />
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  ages: { flexDirection: 'row', gap: 16 },
});

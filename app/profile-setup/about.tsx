import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { StepScreen } from '@/components/profile-setup/step-screen';
import { TextField } from '@/components/profile-setup/text-field';
import { useMyProfile } from '@/hooks/use-my-profile';
import { useSetupStep } from '@/hooks/use-setup-step';
import { ageFrom, MINIMUM_AGE, toBirthDate } from '@/lib/profile';

export default function AboutStep() {
  const { data: profile } = useMyProfile();
  const { problem, setProblem, saveAndContinue, isSaving } = useSetupStep('about');
  const [savedYear = '', savedMonth = '', savedDay = ''] = profile?.birthDate?.split('-') ?? [];
  const [firstName, setFirstName] = useState(profile?.firstName ?? '');
  const [day, setDay] = useState(savedDay);
  const [month, setMonth] = useState(savedMonth);
  const [year, setYear] = useState(savedYear);

  function handleContinue() {
    const birthDate = toBirthDate(day, month, year);
    if (!firstName.trim()) return setProblem('Please tell us your first name.');
    if (!birthDate) return setProblem('Please enter your birthday as day, month and full year, like 23 04 1998.');
    if (ageFrom(birthDate) < MINIMUM_AGE) return setProblem(`Gaze is for people aged ${MINIMUM_AGE} and over.`);
    saveAndContinue({ firstName: firstName.trim(), birthDate });
  }

  return (
    <StepScreen
      step="about"
      title="Let’s begin with you"
      hint="People will see your first name and your age, never your birthday."
      problem={problem}
      isSaving={isSaving}
      onContinue={handleContinue}
    >
      <TextField
        label="First name"
        value={firstName}
        onChangeText={setFirstName}
        maxLength={50}
        autoComplete="given-name"
        autoCapitalize="words"
      />
      <View style={styles.birthday}>
        <TextField label="Birth day" value={day} onChangeText={setDay} maxLength={2} inputMode="numeric" placeholder="DD" />
        <TextField label="Month" value={month} onChangeText={setMonth} maxLength={2} inputMode="numeric" placeholder="MM" />
        <TextField label="Year" value={year} onChangeText={setYear} maxLength={4} inputMode="numeric" placeholder="YYYY" />
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  birthday: { flexDirection: 'row', gap: 16 },
});

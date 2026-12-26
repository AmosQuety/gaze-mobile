import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ProfileIntroduction } from '@/components/profile-introduction';
import { StepScreen } from '@/components/profile-setup/step-screen';
import { TextField } from '@/components/profile-setup/text-field';
import { Colors } from '@/constants/theme';
import { useMyProfile } from '@/hooks/use-my-profile';
import { useSetupStep } from '@/hooks/use-setup-step';
import { MAX_BIO_LENGTH } from '@/lib/profile';

export default function BioStep() {
  const { data: profile } = useMyProfile();
  const { problem, setProblem, saveAndContinue, isSaving } = useSetupStep('bio');
  const [bio, setBio] = useState(profile?.bio ?? '');

  function handleContinue() {
    if (!bio.trim()) return setProblem('Please write a few words about yourself.');
    saveAndContinue({ bio: bio.trim() });
  }

  return (
    <StepScreen
      step="bio"
      title="In your own words"
      hint="A small, true detail says more than a long list."
      problem={problem}
      isSaving={isSaving}
      onContinue={handleContinue}
    >
      <View style={styles.bio}>
        <TextField label="About you" value={bio} onChangeText={setBio} maxLength={MAX_BIO_LENGTH} multiline />
        <Text style={styles.note}>
          {bio.length} of {MAX_BIO_LENGTH} characters
        </Text>
      </View>
      <View style={styles.preview}>
        <Text style={styles.note}>How people will meet you</Text>
        <ProfileIntroduction
          firstName={profile?.firstName ?? null}
          birthDate={profile?.birthDate ?? null}
          city={profile?.city ?? null}
          bio={bio}
        />
      </View>
    </StepScreen>
  );
}

const styles = StyleSheet.create({
  bio: { gap: 8 },
  note: { fontSize: 14, color: Colors.light.mutedText },
  preview: { gap: 8 },
});

import { useRouter } from 'expo-router';
import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProblemMessage } from '@/components/ui/problem-message';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Colors, Fonts } from '@/constants/theme';
import { useMyProfile } from '@/hooks/use-my-profile';
import { SETUP_STEPS, type SetupStep } from '@/lib/profile';
import { useAuthStore } from '@/store/auth-store';

interface StepScreenProps {
  step: SetupStep;
  title: string;
  hint: string;
  problem: string | null;
  isSaving: boolean;
  onContinue: () => void;
  children: React.ReactNode;
}

export function StepScreen({ step, title, hint, problem, isSaving, onContinue, children }: StepScreenProps) {
  const insets = useSafeAreaInsets();
  const isLastStep = step === SETUP_STEPS[SETUP_STEPS.length - 1];

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
      >
        <StepHeader step={step} isSaving={isSaving} />
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.hint}>{hint}</Text>
        <View style={styles.fields}>{children}</View>
        <View style={styles.footer}>
          {problem ? <ProblemMessage message={problem} /> : null}
          <PrimaryButton label={isLastStep ? 'Finish' : 'Continue'} isBusy={isSaving} onPress={onContinue} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function StepHeader({ step, isSaving }: { step: SetupStep; isSaving: boolean }) {
  const position = SETUP_STEPS.indexOf(step);
  const wayOut = useWayOut(SETUP_STEPS[position - 1]);

  return (
    <View>
      <View style={styles.progress} aria-hidden>
        {SETUP_STEPS.map((name, index) => (
          <View key={name} style={[styles.progressPart, index <= position && styles.progressPartDone]} />
        ))}
      </View>
      <View style={styles.headerRow}>
        <Pressable
          accessibilityRole="button"
          disabled={isSaving}
          onPress={wayOut.leave}
          style={styles.headerButton}
        >
          <Text style={styles.headerButtonText}>{wayOut.label}</Text>
        </Pressable>
        <Text style={styles.stepCount}>
          Step {position + 1} of {SETUP_STEPS.length}
        </Text>
      </View>
    </View>
  );
}

/** The first step leads back to Home when editing. A new person has no Home yet, so they can only sign out. */
function useWayOut(previousStep: SetupStep | undefined): { label: string; leave: () => void } {
  const router = useRouter();
  const signOut = useAuthStore((state) => state.signOut);
  const { data: profile } = useMyProfile();

  if (previousStep) return { label: 'Back', leave: () => router.dismissTo(`/profile-setup/${previousStep}`) };
  if (profile?.profileComplete) return { label: 'Close', leave: () => router.dismissTo('/(tabs)') };
  return { label: 'Sign out', leave: () => void signOut() };
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.light.background },
  content: { flexGrow: 1, width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 24 },
  progress: { flexDirection: 'row', gap: 6 },
  progressPart: { flex: 1, height: 3, borderRadius: 2, backgroundColor: Colors.light.line },
  progressPartDone: { backgroundColor: Colors.light.tint },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  headerButton: { minHeight: 48, minWidth: 48, justifyContent: 'center' },
  headerButtonText: { fontSize: 16, color: Colors.light.text },
  stepCount: { fontSize: 14, color: Colors.light.mutedText },
  title: { marginTop: 24, fontFamily: Fonts?.serif, fontSize: 32, lineHeight: 40, color: Colors.light.text },
  hint: { marginTop: 8, fontSize: 16, lineHeight: 24, color: Colors.light.mutedText },
  fields: { marginTop: 32, gap: 32 },
  // Keeps the button at the bottom when the step is shorter than the screen
  footer: { flexGrow: 1, justifyContent: 'flex-end', gap: 16, paddingTop: 32 },
});

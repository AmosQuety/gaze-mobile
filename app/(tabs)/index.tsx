import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProfileIntroduction } from '@/components/profile-introduction';
import { GENDERS, INTERESTED_IN, labelFor, RELATIONSHIP_GOALS } from '@/constants/profile-options';
import { Colors } from '@/constants/theme';
import { useMyPhotos } from '@/hooks/use-my-photos';
import { useMyProfile } from '@/hooks/use-my-profile';
import { useCanReviewPhotos } from '@/hooks/use-photo-review';
import type { MyProfile } from '@/lib/profile';
import { useAuthStore } from '@/store/auth-store';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const signOut = useAuthStore((state) => state.signOut);
  const { data: profile } = useMyProfile();
  const { data: photos } = useMyPhotos();
  const { data: canReview } = useCanReviewPhotos();
  if (!profile) return null;
  const mainPhoto = photos?.find((photo) => photo.primary);

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 32 }]}>
      {mainPhoto ? (
        <Image
          source={{ uri: mainPhoto.url }}
          style={styles.mainPhoto}
          contentFit="cover"
          accessibilityLabel="Your main photo"
        />
      ) : null}
      <ProfileIntroduction {...profile} />
      <View>
        {describe(profile).map(([label, value]) => (
          <View key={label} style={styles.detail}>
            <Text style={styles.detailLabel}>{label}</Text>
            <Text style={styles.detailValue}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        <Link href="/profile-setup/about" asChild>
          <Pressable accessibilityRole="link" style={styles.action}>
            <Text style={styles.editText}>Edit profile</Text>
          </Pressable>
        </Link>
        <Link href="/photos" asChild>
          <Pressable accessibilityRole="link" style={styles.action}>
            <Text style={styles.editText}>Photos</Text>
          </Pressable>
        </Link>
        <Pressable accessibilityRole="button" onPress={() => void signOut()} style={styles.action}>
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </View>
      {canReview ? (
        <Link href="/review-photos" asChild>
          <Pressable accessibilityRole="link" style={styles.action}>
            <Text style={styles.editText}>Review photos</Text>
          </Pressable>
        </Link>
      ) : null}
    </ScrollView>
  );
}

function describe(profile: MyProfile): [label: string, value: string][] {
  const { agePreferenceMin, agePreferenceMax, maxDistanceKm } = profile;
  const details: [string, string | null][] = [
    ['I am', labelFor(GENDERS, profile.gender)],
    ['Would like to meet', labelFor(INTERESTED_IN, profile.interestedIn)],
    ['Aged', agePreferenceMin && agePreferenceMax ? `${agePreferenceMin} to ${agePreferenceMax}` : null],
    ['Within', maxDistanceKm ? `${maxDistanceKm} km` : null],
    ['Hoping for', labelFor(RELATIONSHIP_GOALS, profile.relationshipGoal)],
  ];
  return details.filter((detail): detail is [string, string] => detail[1] !== null);
}

const styles = StyleSheet.create({
  mainPhoto: { width: '100%', aspectRatio: 4 / 5, borderRadius: 16, backgroundColor: Colors.light.line },
  content: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 32, gap: 32 },
  detail: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.line,
  },
  detailLabel: { fontSize: 16, color: Colors.light.mutedText },
  detailValue: { flexShrink: 1, fontSize: 16, textAlign: 'right', color: Colors.light.text },
  actions: { flexDirection: 'row', justifyContent: 'space-between' },
  action: { minHeight: 48, justifyContent: 'center' },
  editText: { fontSize: 16, fontWeight: '600', color: Colors.light.tint },
  signOutText: { fontSize: 16, color: Colors.light.mutedText },
});

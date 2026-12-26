import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Fonts } from '@/constants/theme';
import { ageFrom, type MyProfile } from '@/lib/profile';

type ProfileIntroductionProps = Pick<MyProfile, 'firstName' | 'birthDate' | 'city' | 'bio'>;

/** How a person appears to others: an age, never the birth date. */
export function ProfileIntroduction({ firstName, birthDate, city, bio }: ProfileIntroductionProps) {
  const nameAndAge = [firstName, birthDate ? ageFrom(birthDate) : null].filter(Boolean).join(', ');
  return (
    <View style={styles.introduction}>
      <Text style={styles.name}>{nameAndAge}</Text>
      {city ? <Text style={styles.city}>{city}</Text> : null}
      {bio ? <Text style={styles.bio}>{bio}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  introduction: { gap: 4 },
  name: { fontFamily: Fonts?.serif, fontSize: 32, lineHeight: 40, color: Colors.light.text },
  city: { fontSize: 16, color: Colors.light.mutedText },
  bio: { marginTop: 12, fontSize: 16, lineHeight: 24, color: Colors.light.text },
});

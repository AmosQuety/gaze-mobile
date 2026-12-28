import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProblemMessage } from '@/components/ui/problem-message';
import { PrimaryButton } from '@/components/ui/primary-button';
import { Colors, Fonts } from '@/constants/theme';
import { useDeletePhoto, useMyPhotos, useReorderPhotos, useUploadPhoto } from '@/hooks/use-my-photos';
import { describePhotoError, MAX_PHOTOS, withMainPhoto, type Photo } from '@/lib/photos';

export default function PhotosScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { data: photos, isError, refetch } = useMyPhotos();
  const upload = useUploadPhoto();
  const remove = useDeletePhoto();
  const reorder = useReorderPhotos();
  const [problem, setProblem] = useState<string | null>(null);
  const isBusy = upload.isPending || remove.isPending || reorder.isPending;

  async function addPhoto() {
    setProblem(null);
    const choice = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 5],
      quality: 0.8,
    });
    if (choice.canceled || !choice.assets[0]) return;
    upload.mutate(choice.assets[0], { onError: (error) => setProblem(describePhotoError(error)) });
  }

  function change(action: () => void) {
    setProblem(null);
    action();
  }

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>Back</Text>
      </Pressable>
      <Text accessibilityRole="header" style={styles.title}>
        Your photos
      </Text>
      <Text style={styles.hint}>
        Add up to {MAX_PHOTOS}. The first one is your main photo, the one people see first.
      </Text>

      {isError ? (
        <View style={styles.loadProblem}>
          <ProblemMessage message="We could not load your photos." />
          <Pressable accessibilityRole="button" onPress={() => void refetch()} style={styles.smallButton}>
            <Text style={styles.linkText}>Try again</Text>
          </Pressable>
        </View>
      ) : !photos ? (
        <ActivityIndicator color={Colors.light.tint} />
      ) : (
        <View style={styles.list}>
          {photos.map((photo) => (
            <PhotoRow
              key={photo.id}
              photo={photo}
              disabled={isBusy}
              onMakeMain={() =>
                change(() =>
                  reorder.mutate(withMainPhoto(photos, photo.id), {
                    onError: (error) => setProblem(describePhotoError(error)),
                  })
                )
              }
              onRemove={() =>
                change(() => remove.mutate(photo.id, { onError: (error) => setProblem(describePhotoError(error)) }))
              }
            />
          ))}
          {photos.length === 0 ? <Text style={styles.hint}>You have not added a photo yet.</Text> : null}
        </View>
      )}

      <View style={styles.footer}>
        {problem ? <ProblemMessage message={problem} /> : null}
        {photos && photos.length < MAX_PHOTOS ? (
          <PrimaryButton label="Add a photo" isBusy={upload.isPending} onPress={() => void addPhoto()} />
        ) : null}
      </View>
    </ScrollView>
  );
}

interface PhotoRowProps {
  photo: Photo;
  disabled: boolean;
  onMakeMain: () => void;
  onRemove: () => void;
}

function PhotoRow({ photo, disabled, onMakeMain, onRemove }: PhotoRowProps) {
  return (
    <View style={styles.row}>
      <Image
        source={{ uri: photo.url }}
        style={styles.thumbnail}
        contentFit="cover"
        accessibilityLabel={photo.primary ? 'Your main photo' : `Photo ${photo.position + 1}`}
      />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{photo.primary ? 'Main photo' : `Photo ${photo.position + 1}`}</Text>
        {photo.moderationStatus === 'PENDING' ? <Text style={styles.note}>Waiting for review</Text> : null}
        {photo.moderationStatus === 'REJECTED' ? (
          <Text style={styles.rejectedNote}>Not approved. Remove it and add another photo.</Text>
        ) : null}
        <View style={styles.rowActions}>
          {!photo.primary ? (
            <Pressable accessibilityRole="button" disabled={disabled} onPress={onMakeMain} style={styles.smallButton}>
              <Text style={styles.linkText}>Make main</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" disabled={disabled} onPress={onRemove} style={styles.smallButton}>
            <Text style={styles.removeText}>Remove</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 24, gap: 16 },
  back: { minHeight: 48, minWidth: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  backText: { fontSize: 16, color: Colors.light.text },
  title: { fontFamily: Fonts?.serif, fontSize: 32, lineHeight: 40, color: Colors.light.text },
  hint: { fontSize: 16, lineHeight: 24, color: Colors.light.mutedText },
  loadProblem: { gap: 8 },
  list: { gap: 16, marginTop: 8 },
  row: { flexDirection: 'row', gap: 16, alignItems: 'center' },
  thumbnail: { width: 96, height: 120, borderRadius: 12, backgroundColor: Colors.light.line },
  rowText: { flex: 1, gap: 4 },
  rowTitle: { fontSize: 16, fontWeight: '600', color: Colors.light.text },
  note: { fontSize: 14, color: Colors.light.mutedText },
  rejectedNote: { fontSize: 14, color: Colors.light.error },
  rowActions: { flexDirection: 'row', gap: 16 },
  smallButton: { minHeight: 48, justifyContent: 'center' },
  linkText: { fontSize: 16, fontWeight: '600', color: Colors.light.tint },
  removeText: { fontSize: 16, color: Colors.light.error },
  footer: { flexGrow: 1, justifyContent: 'flex-end', gap: 16, paddingTop: 16 },
});

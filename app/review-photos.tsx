import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ProblemMessage } from '@/components/ui/problem-message';
import { Colors, Fonts } from '@/constants/theme';
import { useCanReviewPhotos, usePhotosToReview, useReviewPhoto } from '@/hooks/use-photo-review';
import {
  describeAutomaticCheck,
  describeReviewError,
  type PhotoToReview,
  type ReviewDecision,
} from '@/lib/photo-review';

/** For moderators: each photo that waits for a person, with Approve and Reject. */
export default function ReviewPhotosScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const access = useCanReviewPhotos();
  const queue = usePhotosToReview();
  const review = useReviewPhoto();
  const [problem, setProblem] = useState<string | null>(null);

  function decide(photo: PhotoToReview, decision: ReviewDecision) {
    setProblem(null);
    review.mutate({ id: photo.id, decision }, { onError: (error) => setProblem(describeReviewError(error)) });
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}>
      <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>Back</Text>
      </Pressable>
      <Text accessibilityRole="header" style={styles.title}>
        Review photos
      </Text>

      {access.data === false ? (
        <Text style={styles.hint}>Only moderators can review photos.</Text>
      ) : queue.isError ? (
        <View style={styles.gap}>
          <ProblemMessage message={describeReviewError(queue.error)} />
          <Pressable accessibilityRole="button" onPress={() => void queue.refetch()} style={styles.smallButton}>
            <Text style={styles.linkText}>Try again</Text>
          </Pressable>
        </View>
      ) : !queue.data ? (
        <ActivityIndicator color={Colors.light.tint} />
      ) : queue.data.length === 0 ? (
        <Text style={styles.hint}>No photos are waiting for review.</Text>
      ) : (
        <View style={styles.list}>
          <Text style={styles.hint}>
            {queue.data.length === 1 ? '1 photo waits' : `${queue.data.length} photos wait`} for a decision. Flagged
            photos come first.
          </Text>
          {problem ? <ProblemMessage message={problem} /> : null}
          {queue.data.map((photo) => (
            <ReviewCard
              key={photo.id}
              photo={photo}
              disabled={review.isPending}
              onDecide={(decision) => decide(photo, decision)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

interface ReviewCardProps {
  photo: PhotoToReview;
  disabled: boolean;
  onDecide: (decision: ReviewDecision) => void;
}

function ReviewCard({ photo, disabled, onDecide }: ReviewCardProps) {
  const flagged = photo.automaticCheck === 'REJECTED';
  return (
    <View style={[styles.card, flagged && styles.flaggedCard]}>
      <Image
        source={{ uri: photo.url }}
        style={styles.photo}
        contentFit="contain"
        accessibilityLabel="Photo to review"
      />
      <Text style={[styles.note, flagged && styles.flaggedNote]}>{describeAutomaticCheck(photo)}</Text>
      <Text style={styles.note}>Uploaded {new Date(photo.uploadedAt).toLocaleString()}</Text>
      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={() => onDecide('APPROVED')}
          style={[styles.decision, styles.approve]}>
          <Text style={styles.approveText}>Approve</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={disabled}
          onPress={() => onDecide('REJECTED')}
          style={[styles.decision, styles.reject]}>
          <Text style={styles.rejectText}>Reject</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  back: {
    minHeight: 48,
    minWidth: 48,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  backText: { fontSize: 16, color: Colors.light.text },
  title: {
    fontFamily: Fonts?.serif,
    fontSize: 32,
    lineHeight: 40,
    color: Colors.light.text,
  },
  hint: { fontSize: 16, lineHeight: 24, color: Colors.light.mutedText },
  gap: { gap: 8 },
  list: { gap: 24 },
  card: {
    gap: 8,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.line,
  },
  flaggedCard: { borderColor: Colors.light.error },
  photo: {
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: 12,
    backgroundColor: Colors.light.line,
  },
  note: { fontSize: 14, lineHeight: 20, color: Colors.light.mutedText },
  flaggedNote: { color: Colors.light.error, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 12 },
  decision: {
    flex: 1,
    minHeight: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  approve: { backgroundColor: Colors.light.tint },
  approveText: { fontSize: 16, fontWeight: '600', color: '#ffffff' },
  reject: { borderWidth: 1, borderColor: Colors.light.error },
  rejectText: { fontSize: 16, fontWeight: '600', color: Colors.light.error },
  smallButton: { minHeight: 48, justifyContent: 'center' },
  linkText: { fontSize: 16, fontWeight: '600', color: Colors.light.tint },
});

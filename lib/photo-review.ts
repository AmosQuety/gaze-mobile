import { ApiError, callApi } from '@/lib/api';

const ADMIN_PATH = '/api/v1/admin';

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ReviewDecision = 'APPROVED' | 'REJECTED';

/** A photo as a moderator sees it. automaticCheck is what Cloudinary's check said, or null when it has not run. */
export interface PhotoToReview {
  id: string;
  url: string;
  ownerId: string;
  moderationStatus: ReviewStatus;
  automaticCheck: ReviewDecision | null;
  uploadedAt: string;
  reviewedAt: string | null;
}

/** Whether to show the review screen. The API checks again on every review, so this only hides a useless link. */
export async function canReviewPhotos(): Promise<boolean> {
  const access = await callApi<{ canReviewPhotos: boolean }>(`${ADMIN_PATH}/access`);
  return access.canReviewPhotos;
}

/** Up to 50 photos, the ones Cloudinary flagged first, then the oldest. */
export function listPhotosToReview(status: ReviewStatus = 'PENDING'): Promise<PhotoToReview[]> {
  return callApi<PhotoToReview[]>(`${ADMIN_PATH}/photos?status=${status}`);
}

export function reviewPhoto(id: string, decision: ReviewDecision): Promise<PhotoToReview> {
  return callApi<PhotoToReview>(`${ADMIN_PATH}/photos/${encodeURIComponent(id)}/review`, {
    method: 'POST',
    body: { decision },
  });
}

/** The line a moderator reads under each photo. */
export function describeAutomaticCheck(photo: PhotoToReview): string {
  switch (photo.automaticCheck) {
    case 'REJECTED':
      return 'Flagged by the automatic check. Look closely before you approve it.';
    case 'APPROVED':
      return 'Passed the automatic check.';
    default:
      return 'Not checked automatically.';
  }
}

/** The queue after one decision: the decided photo leaves it, and the others keep their order. */
export function withoutPhoto(queue: PhotoToReview[], id: string): PhotoToReview[] {
  return queue.filter((photo) => photo.id !== id);
}

export function describeReviewError(error: Error): string {
  if (error instanceof ApiError) {
    if (error.code === 'AUTH_FORBIDDEN') return 'Only moderators can review photos.';
    if (error.code === 'PHOTO_NOT_FOUND') return 'This photo was removed by its owner.';
  }
  return 'We could not save this decision. Check your connection and try again.';
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  canReviewPhotos,
  listPhotosToReview,
  reviewPhoto,
  withoutPhoto,
  type PhotoToReview,
  type ReviewDecision,
} from '@/lib/photo-review';

const ACCESS_KEY = ['photo-review-access'];
const QUEUE_KEY = ['photo-review-queue'];

export function useCanReviewPhotos() {
  // Being a moderator rarely changes, so one check per session is enough
  return useQuery({
    queryKey: ACCESS_KEY,
    queryFn: canReviewPhotos,
    staleTime: Infinity,
  });
}

export function usePhotosToReview() {
  return useQuery({
    queryKey: QUEUE_KEY,
    queryFn: () => listPhotosToReview('PENDING'),
  });
}

export function useReviewPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: ReviewDecision }) => reviewPhoto(id, decision),
    onSuccess: async (decided) => {
      await queryClient.cancelQueries({ queryKey: QUEUE_KEY });
      queryClient.setQueryData<PhotoToReview[]>(QUEUE_KEY, (queue) => withoutPhoto(queue ?? [], decided.id));
    },
  });
}

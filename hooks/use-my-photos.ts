import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { PickedPhoto } from '@/lib/photo-file';
import { deletePhoto, listPhotos, reorderPhotos, uploadPhoto, type Photo } from '@/lib/photos';

const MY_PHOTOS_KEY = ['my-photos'];

export function useMyPhotos() {
  return useQuery({ queryKey: MY_PHOTOS_KEY, queryFn: listPhotos });
}

/** Every change answers with the full list, so it replaces the cached one and needs no second request. */
function usePhotoChange<T>(change: (input: T) => Promise<Photo[]>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: async (photos) => {
      await queryClient.cancelQueries({ queryKey: MY_PHOTOS_KEY });
      queryClient.setQueryData(MY_PHOTOS_KEY, photos);
    },
  });
}

export function useUploadPhoto() {
  return usePhotoChange((picked: PickedPhoto) => uploadPhoto(picked));
}

export function useDeletePhoto() {
  return usePhotoChange((id: string) => deletePhoto(id));
}

export function useReorderPhotos() {
  return usePhotoChange((photoIds: string[]) => reorderPhotos(photoIds));
}

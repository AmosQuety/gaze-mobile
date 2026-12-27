import type { PickedPhoto } from '@/lib/photo-file';

export type { PickedPhoto } from '@/lib/photo-file';

/** In the browser, the picker gives a blob: address, and FormData needs the file itself. */
export async function toUploadFile(picked: PickedPhoto): Promise<Blob> {
  const response = await fetch(picked.uri);
  return response.blob();
}

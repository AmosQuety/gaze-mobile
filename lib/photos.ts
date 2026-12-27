import { ApiError, callApi } from '@/lib/api';
import { toUploadFile, type PickedPhoto } from '@/lib/photo-file';

/** The most photos a profile can have. The API refuses a sixth. */
export const MAX_PHOTOS = 5;

const PHOTOS_PATH = '/api/v1/profiles/photos';

/** One of the signed-in person's own photos, as the API returns it. The first one is the main photo. */
export interface Photo {
  id: string;
  url: string;
  position: number;
  primary: boolean;
  moderationStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
}

/** The API's permission for one upload straight to Cloudinary. */
export interface UploadSignature {
  uploadUrl: string;
  apiKey: string;
  signature: string;
  publicId: string;
  fields: Record<string, string>;
}

/** The part of Cloudinary's answer that proves the upload happened. */
interface CloudinaryAnswer {
  public_id: string;
  version: number;
  signature: string;
}

export function listPhotos(): Promise<Photo[]> {
  return callApi<Photo[]>(PHOTOS_PATH);
}

/**
 * Uploads one photo. The file goes straight to Cloudinary, so it never passes through the Gaze server; the server only
 * signs the upload and then checks Cloudinary's proof that it happened. Returns all the person's photos in order.
 */
export async function uploadPhoto(picked: PickedPhoto): Promise<Photo[]> {
  const permission = await callApi<UploadSignature>(`${PHOTOS_PATH}/upload-signature`, { method: 'POST' });
  const form = buildUploadForm(permission, await toUploadFile(picked));
  const response = await fetch(permission.uploadUrl, { method: 'POST', body: form });
  const answer = readCloudinaryAnswer(response.ok ? await response.json().catch(() => null) : null);
  return callApi<Photo[]>(PHOTOS_PATH, {
    method: 'POST',
    body: { publicId: answer.public_id, version: answer.version, signature: answer.signature },
  });
}

export function deletePhoto(id: string): Promise<Photo[]> {
  return callApi<Photo[]>(`${PHOTOS_PATH}/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function reorderPhotos(photoIds: string[]): Promise<Photo[]> {
  return callApi<Photo[]>(`${PHOTOS_PATH}/order`, { method: 'PUT', body: { photoIds } });
}

/** The order that makes one photo the main one and keeps the others as they were. */
export function withMainPhoto(photos: Photo[], mainId: string): string[] {
  const others = photos.filter((photo) => photo.id !== mainId).map((photo) => photo.id);
  return [mainId, ...others];
}

/** Cloudinary refuses the upload unless every signed field arrives exactly as it was signed. */
export function buildUploadForm(permission: UploadSignature, file: Blob | object): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(permission.fields)) form.append(name, value);
  form.append('api_key', permission.apiKey);
  form.append('signature', permission.signature);
  // The file goes last, because some servers stop reading the other fields once the file starts
  form.append('file', file as Blob);
  return form;
}

export function readCloudinaryAnswer(answer: unknown): CloudinaryAnswer {
  const candidate = answer as Partial<CloudinaryAnswer> | null;
  if (
    !candidate ||
    typeof candidate.public_id !== 'string' ||
    typeof candidate.version !== 'number' ||
    typeof candidate.signature !== 'string'
  ) {
    throw new ApiError(502, 'PHOTO_UPLOAD_FAILED', 'The photo could not be uploaded');
  }
  return { public_id: candidate.public_id, version: candidate.version, signature: candidate.signature };
}

/** Words for the person, chosen from the error code. */
export function describePhotoError(error: Error): string {
  if (!(error instanceof ApiError)) return 'We could not upload this photo. Check your connection and try again.';
  switch (error.code) {
    case 'PHOTO_LIMIT_REACHED':
      return `You can have up to ${MAX_PHOTOS} photos. Remove one to add another.`;
    case 'PHOTOS_UNAVAILABLE':
      return 'Photo uploads are not available right now. Please try again later.';
    case 'PHOTO_UPLOAD_FAILED':
      return 'This photo could not be uploaded. Try a JPEG or PNG photo.';
    default:
      return 'We could not save this photo. Check your connection and try again.';
  }
}

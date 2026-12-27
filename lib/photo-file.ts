/** A photo the person chose with the image picker. */
export interface PickedPhoto {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
}

/** On phones, React Native's FormData reads the file from its uri itself. */
export async function toUploadFile(picked: PickedPhoto): Promise<object> {
  return {
    uri: picked.uri,
    name: picked.fileName ?? 'photo.jpg',
    type: picked.mimeType ?? 'image/jpeg',
  };
}

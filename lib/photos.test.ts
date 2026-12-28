import { ApiError } from '@/lib/api';
import { buildUploadForm, cloudinaryRefusal, describePhotoError, readCloudinaryAnswer, withMainPhoto, type Photo } from '@/lib/photos';

// The real ApiError is used; only what talks to AuthHub and the phone's key store is replaced
jest.mock('@/lib/auth', () => ({ SessionEndedError: class SessionEndedError extends Error {} }));
jest.mock('@/lib/auth-prompt', () => ({ readReturnedGrant: jest.fn() }));
jest.mock('@/lib/token-storage', () => ({ loadTokens: jest.fn(), saveTokens: jest.fn(), clearTokens: jest.fn() }));

function photo(id: string, position: number): Photo {
  return { id, url: `https://example.test/${id}`, position, primary: position === 0, moderationStatus: 'PENDING' };
}

test('making a photo the main one keeps the others in their order', () => {
  const photos = [photo('a', 0), photo('b', 1), photo('c', 2)];
  expect(withMainPhoto(photos, 'c')).toEqual(['c', 'a', 'b']);
  expect(withMainPhoto(photos, 'a')).toEqual(['a', 'b', 'c']);
});

test('the upload form carries every signed field unchanged, then the file', () => {
  const file = { uri: 'file:///photo.jpg', name: 'photo.jpg', type: 'image/jpeg' };
  const form = buildUploadForm(
    {
      uploadUrl: 'https://api.cloudinary.com/v1_1/gaze/image/upload',
      apiKey: 'key',
      signature: 'sig',
      publicId: 'gaze/users/1/2',
      fields: { public_id: 'gaze/users/1/2', timestamp: '1700000000', overwrite: 'false' },
    },
    file
  );
  const fields = entriesOf(form);
  expect(fields.map(([name]) => name)).toEqual(['public_id', 'timestamp', 'overwrite', 'api_key', 'signature', 'file']);
  expect(fields).toContainEqual(['timestamp', '1700000000']);
  expect(fields).toContainEqual(['signature', 'sig']);
});

test('only a complete Cloudinary answer is accepted', () => {
  expect(readCloudinaryAnswer({ public_id: 'p', version: 3, signature: 's', bytes: 10 })).toEqual({
    public_id: 'p',
    version: 3,
    signature: 's',
  });
  for (const broken of [null, {}, { public_id: 'p', version: '3', signature: 's' }, { error: { message: 'no' } }]) {
    expect(() => readCloudinaryAnswer(broken)).toThrow(ApiError);
  }
});

test('tells the person what to do about each problem', () => {
  expect(describePhotoError(new ApiError(409, 'PHOTO_LIMIT_REACHED', ''))).toContain('up to 5 photos');
  expect(describePhotoError(new ApiError(503, 'PHOTOS_UNAVAILABLE', ''))).toContain('not available');
  expect(describePhotoError(new Error('offline'))).toContain('connection');
});

test("keeps Cloudinary's own reason when it refuses an upload", () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const badKey = cloudinaryRefusal(401, { error: { message: 'Invalid Signature abc. String to sign - x' } });
  expect(badKey.code).toBe('PHOTO_UPLOAD_NOT_ALLOWED');
  expect(badKey.status).toBe(401);
  expect(describePhotoError(badKey)).toContain('not your photo');

  const badFile = cloudinaryRefusal(400, { error: { message: 'Image file format gif not allowed' } });
  expect(badFile.code).toBe('PHOTO_UPLOAD_REJECTED');
  expect(describePhotoError(badFile)).toBe('This photo could not be uploaded: Image file format gif not allowed');

  expect(cloudinaryRefusal(500, null).message).toBe('Cloudinary answered HTTP 500');
  expect(warn).toHaveBeenCalledTimes(3);
  warn.mockRestore();
});

/** React Native's FormData lists its parts with getParts; the browser's has entries. */
function entriesOf(form: FormData): [string, unknown][] {
  const native = form as unknown as { getParts?: () => { fieldName: string; string?: string }[] };
  if (native.getParts) return native.getParts().map((part) => [part.fieldName, part.string ?? part]);
  return Array.from((form as unknown as { entries: () => Iterable<[string, unknown]> }).entries());
}

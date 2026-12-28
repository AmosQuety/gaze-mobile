import { ApiError } from '@/lib/api';
import { describeAutomaticCheck, describeReviewError, withoutPhoto, type PhotoToReview } from '@/lib/photo-review';

// The real ApiError is used; only what talks to AuthHub and the phone's key store is replaced
jest.mock('@/lib/auth', () => ({
  SessionEndedError: class SessionEndedError extends Error {},
}));
jest.mock('@/lib/auth-prompt', () => ({ readReturnedGrant: jest.fn() }));
jest.mock('@/lib/token-storage', () => ({
  loadTokens: jest.fn(),
  saveTokens: jest.fn(),
  clearTokens: jest.fn(),
}));

function photo(id: string, automaticCheck: PhotoToReview['automaticCheck'] = null): PhotoToReview {
  return {
    id,
    url: `https://example.test/${id}`,
    ownerId: 'owner',
    moderationStatus: 'PENDING',
    automaticCheck,
    uploadedAt: '2026-12-28T12:00:00Z',
    reviewedAt: null,
  };
}

test('a decided photo leaves the queue and the rest keep their order', () => {
  const queue = [photo('a'), photo('b'), photo('c')];
  expect(withoutPhoto(queue, 'b').map((item) => item.id)).toEqual(['a', 'c']);
  expect(withoutPhoto(queue, 'missing')).toHaveLength(3);
});

test('says what the automatic check found', () => {
  expect(describeAutomaticCheck(photo('a', 'REJECTED'))).toContain('Flagged');
  expect(describeAutomaticCheck(photo('a', 'APPROVED'))).toContain('Passed');
  expect(describeAutomaticCheck(photo('a'))).toContain('Not checked');
});

test('explains a refused decision', () => {
  expect(describeReviewError(new ApiError(403, 'AUTH_FORBIDDEN', ''))).toContain('Only moderators');
  expect(describeReviewError(new ApiError(404, 'PHOTO_NOT_FOUND', ''))).toContain('removed');
  expect(describeReviewError(new Error('offline'))).toContain('connection');
});

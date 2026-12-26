import { callApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth-store';

jest.mock('@/lib/auth', () => ({
  SessionEndedError: class SessionEndedError extends Error {
    message = 'Please sign in again.';
  },
  SignInError: class SignInError extends Error {},
  revokeSession: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('@/lib/auth-prompt', () => ({ readReturnedGrant: jest.fn() }));
jest.mock('@/lib/token-storage', () => ({ loadTokens: jest.fn(), saveTokens: jest.fn(), clearTokens: jest.fn() }));

function signInAs(name: string) {
  const tokens = { accessToken: `access-${name}`, refreshToken: `refresh-${name}`, expiresAt: Date.now() + 600_000 };
  useAuthStore.setState({ tokens, status: 'signedIn' });
}

function answer(status: number, body: object): Response {
  return { status, ok: status < 400, json: async () => body } as Response;
}

test.each([
  ['a late answer', answer(200, { data: { firstName: 'Amina' } })],
  // Trying again here would save one person's answers in the other person's profile
  ['a late refusal', answer(401, { code: 'AUTH_TOKEN_EXPIRED' })],
])('keeps %s away from the next person who signs in', async (_name, lateAnswer) => {
  let deliver: (response: Response) => void = () => {};
  const fetchMock = jest.fn(() => new Promise<Response>((resolve) => (deliver = resolve)));
  global.fetch = fetchMock as unknown as typeof fetch;

  signInAs('amina');
  const save = callApi('/api/v1/profiles/me', { method: 'PATCH', body: { bio: 'Hello' } });
  const refused = expect(save).rejects.toThrow('Please sign in again.');
  await new Promise(setImmediate);
  await useAuthStore.getState().signOut();
  signInAs('brian');
  deliver(lateAnswer);

  await refused;
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

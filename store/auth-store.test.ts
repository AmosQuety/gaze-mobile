import { refreshTokens, revokeSession, SessionEndedError, signInWithAuthHub, type AuthTokens } from '@/lib/auth';
import { queryClient } from '@/lib/query-client';
import { clearTokens, saveTokens } from '@/lib/token-storage';
import { getAccessToken, refreshAccessToken, useAuthStore } from '@/store/auth-store';

jest.mock('@/lib/auth', () => ({
  SessionEndedError: class SessionEndedError extends Error {
    message = 'Please sign in again.';
  },
  SignInError: class SignInError extends Error {},
  signInWithAuthHub: jest.fn(),
  exchangeCode: jest.fn(),
  refreshTokens: jest.fn(),
  revokeSession: jest.fn(),
}));
jest.mock('@/lib/auth-prompt', () => ({ readReturnedGrant: jest.fn() }));
jest.mock('@/lib/token-storage', () => ({ loadTokens: jest.fn(), saveTokens: jest.fn(), clearTokens: jest.fn() }));

const MINUTE = 60_000;

function tokens(name: string, lifetime: number): AuthTokens {
  return { accessToken: `access-${name}`, refreshToken: `refresh-${name}`, expiresAt: Date.now() + lifetime };
}

function signedInWith(current: AuthTokens) {
  useAuthStore.setState({ tokens: current, status: 'signedIn', notice: null });
}

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.mocked(revokeSession).mockResolvedValue();
});

test('uses the saved token while it is still valid', async () => {
  signedInWith(tokens('old', 10 * MINUTE));
  await expect(getAccessToken()).resolves.toBe('access-old');
  expect(refreshTokens).not.toHaveBeenCalled();
});

test('refreshes once when several requests need a new token together', async () => {
  signedInWith(tokens('old', 30_000));
  const renewed = tokens('new', 15 * MINUTE);
  jest.mocked(refreshTokens).mockResolvedValue(renewed);

  const results = await Promise.all([getAccessToken(), getAccessToken(), refreshAccessToken()]);

  expect(results).toEqual(['access-new', 'access-new', 'access-new']);
  expect(refreshTokens).toHaveBeenCalledTimes(1);
  expect(saveTokens).toHaveBeenCalledWith(renewed);
});

test('signs out and says why when AuthHub refuses the refresh token', async () => {
  signedInWith(tokens('old', 0));
  jest.mocked(refreshTokens).mockRejectedValue(new SessionEndedError());

  await expect(getAccessToken()).rejects.toThrow('Please sign in again.');

  expect(useAuthStore.getState()).toMatchObject({ status: 'signedOut', tokens: null, notice: 'Please sign in again.' });
  expect(clearTokens).toHaveBeenCalled();
});

test('keeps the session when the network fails, and tries again next time', async () => {
  signedInWith(tokens('old', 0));
  jest.mocked(refreshTokens).mockRejectedValueOnce(new TypeError('Network request failed'));
  await expect(getAccessToken()).rejects.toThrow('Network request failed');
  expect(useAuthStore.getState().status).toBe('signedIn');

  jest.mocked(refreshTokens).mockResolvedValue(tokens('new', 15 * MINUTE));
  await expect(getAccessToken()).resolves.toBe('access-new');
});

test('stays signed out when a refresh finishes after signing out', async () => {
  signedInWith(tokens('old', 0));
  let finishRefresh: (renewed: AuthTokens) => void = () => {};
  jest.mocked(refreshTokens).mockReturnValue(new Promise((resolve) => (finishRefresh = resolve)));

  const request = getAccessToken();
  await useAuthStore.getState().signOut();
  finishRefresh(tokens('new', 15 * MINUTE));

  await expect(request).rejects.toThrow(SessionEndedError);
  expect(useAuthStore.getState().status).toBe('signedOut');
  expect(saveTokens).not.toHaveBeenCalled();
  expect(revokeSession).toHaveBeenCalledWith('refresh-new');
});

test("signing out removes this person's data even when AuthHub cannot be reached", async () => {
  signedInWith(tokens('old', 10 * MINUTE));
  queryClient.setQueryData(['my-profile'], { firstName: 'Amina' });
  jest.mocked(revokeSession).mockRejectedValue(new TypeError('Network request failed'));

  await useAuthStore.getState().signOut();

  expect(useAuthStore.getState().status).toBe('signedOut');
  expect(clearTokens).toHaveBeenCalled();
  expect(queryClient.getQueryData(['my-profile'])).toBeUndefined();
});

test('ends the AuthHub session even when the saved tokens cannot be deleted', async () => {
  signedInWith(tokens('old', 10 * MINUTE));
  jest.mocked(clearTokens).mockRejectedValue(new Error('Storage is full'));

  await useAuthStore.getState().signOut();

  expect(revokeSession).toHaveBeenCalledWith('refresh-old');
  expect(useAuthStore.getState().status).toBe('signedOut');
});

test('keeps working when the renewed tokens cannot be saved', async () => {
  signedInWith(tokens('old', 0));
  jest.mocked(refreshTokens).mockResolvedValue(tokens('new', 15 * MINUTE));
  jest.mocked(saveTokens).mockRejectedValue(new Error('Storage is full'));
  await expect(getAccessToken()).resolves.toBe('access-new');
});

describe('signing in', () => {
  beforeEach(() => useAuthStore.setState({ tokens: null, status: 'signedOut', isSigningIn: false, notice: null }));

  test('starts only once when the button is pressed twice', async () => {
    jest.mocked(signInWithAuthHub).mockResolvedValue(tokens('new', 15 * MINUTE));
    const { signIn } = useAuthStore.getState();
    await Promise.all([signIn(), signIn()]);
    expect(signInWithAuthHub).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState()).toMatchObject({ status: 'signedIn', isSigningIn: false });
  });

  test('stays signed out when the user closes the browser', async () => {
    jest.mocked(signInWithAuthHub).mockResolvedValue(null);
    await useAuthStore.getState().signIn();
    expect(useAuthStore.getState()).toMatchObject({ status: 'signedOut', notice: 'Sign-in was cancelled.' });
  });

  test('hides technical errors from the user', async () => {
    jest.mocked(signInWithAuthHub).mockRejectedValue(new Error('invalid_grant'));
    await useAuthStore.getState().signIn();
    const { status, notice, isSigningIn } = useAuthStore.getState();
    expect({ status, isSigningIn }).toEqual({ status: 'signedOut', isSigningIn: false });
    expect(notice).toMatch(/could not sign you in/);
  });
});

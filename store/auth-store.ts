import { create } from 'zustand';

import {
  exchangeCode,
  refreshTokens,
  revokeSession,
  SessionEndedError,
  SignInError,
  signInWithAuthHub,
  type AuthTokens,
} from '@/lib/auth';
import { readReturnedGrant } from '@/lib/auth-prompt';
import { queryClient } from '@/lib/query-client';
import { clearTokens, loadTokens, saveTokens } from '@/lib/token-storage';

type AuthStatus = 'loading' | 'signedOut' | 'signedIn';

interface AuthState {
  status: AuthStatus;
  tokens: AuthTokens | null;
  /** Kept here, not in the login screen, because Android opens a second login screen on returning from AuthHub. */
  isSigningIn: boolean;
  /** Tells the user why they are not signed in. Shown on the login screen. */
  notice: string | null;
  restoreSession: () => Promise<void>;
  signIn: () => Promise<void>;
  /** Web only: completes the sign-in after AuthHub sends the browser back to the callback page. */
  finishWebSignIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

// Refreshing a little early avoids sending a token that expires on the way
const REFRESH_MARGIN_MS = 60_000;
const SIGN_IN_FAILED = 'We could not sign you in. Check your connection and try again.';

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  tokens: null,
  isSigningIn: false,
  notice: null,

  restoreSession: async () => {
    try {
      const tokens = await loadTokens();
      set({ tokens, status: tokens ? 'signedIn' : 'signedOut' });
    } catch (error) {
      // Android cannot read its saved values after some restores and lock-screen changes
      console.warn('Saved session could not be read', error);
      set({ tokens: null, status: 'signedOut' });
    }
  },

  signIn: () => completeSignIn(signInWithAuthHub),

  finishWebSignIn: () =>
    completeSignIn(async () => {
      const grant = readReturnedGrant();
      return grant ? exchangeCode(grant) : null;
    }),

  signOut: async () => {
    const { tokens } = get();
    await endLocalSession(null);
    if (!tokens) return;
    try {
      await revokeSession(tokens.refreshToken);
    } catch (error) {
      // Offline, for example. The user is signed out here either way, and AuthHub drops the session within 7 days.
      console.warn('AuthHub session could not be ended', error);
    }
  },
}));

async function completeSignIn(getTokens: () => Promise<AuthTokens | null>): Promise<void> {
  if (useAuthStore.getState().isSigningIn) return;
  useAuthStore.setState({ isSigningIn: true, notice: null });
  try {
    const tokens = await getTokens();
    if (!tokens) {
      useAuthStore.setState({ notice: 'Sign-in was cancelled.' });
      return;
    }
    await rememberTokens(tokens);
    useAuthStore.setState({ tokens, status: 'signedIn' });
  } catch (error) {
    console.warn('Sign-in failed', error);
    useAuthStore.setState({ notice: error instanceof SignInError ? error.message : SIGN_IN_FAILED });
  } finally {
    useAuthStore.setState({ isSigningIn: false });
  }
}

let sessionNumber = 0;

/** Changes at every sign-out, so slow work can tell whether the person who started it is still the one signed in. */
export function getSessionNumber(): number {
  return sessionNumber;
}

let refreshInProgress: Promise<string> | null = null;

/** A token that is valid for at least another minute. Throws SessionEndedError when the user must sign in again. */
export async function getAccessToken(): Promise<string> {
  const { tokens } = useAuthStore.getState();
  if (!tokens) throw new SessionEndedError();
  return tokens.expiresAt - Date.now() > REFRESH_MARGIN_MS ? tokens.accessToken : refreshAccessToken();
}

/**
 * Gets a new access token. Requests that arrive together share one refresh, because AuthHub ends the session when the
 * same refresh token is used twice.
 */
export function refreshAccessToken(): Promise<string> {
  refreshInProgress ??= refresh().finally(() => {
    refreshInProgress = null;
  });
  return refreshInProgress;
}

async function refresh(): Promise<string> {
  const { tokens: current } = useAuthStore.getState();
  if (!current) throw new SessionEndedError();

  let renewed: AuthTokens;
  try {
    renewed = await refreshTokens(current.refreshToken);
  } catch (error) {
    if (error instanceof SessionEndedError && isStillCurrent(current)) await endLocalSession(error.message);
    throw error;
  }

  // The user signed out while AuthHub was answering, so the new session must not bring them back
  if (!isStillCurrent(current)) {
    await revokeSession(renewed.refreshToken).catch((error) => console.warn('Unused session not ended', error));
    throw new SessionEndedError();
  }
  useAuthStore.setState({ tokens: renewed });
  await rememberTokens(renewed);
  return renewed.accessToken;
}

function isStillCurrent(tokens: AuthTokens): boolean {
  return useAuthStore.getState().tokens === tokens;
}

async function endLocalSession(notice: string | null): Promise<void> {
  sessionNumber += 1;
  useAuthStore.setState({ tokens: null, status: 'signedOut', notice });
  // The next person to sign in on this phone must not see this person's data
  queryClient.clear();
  try {
    await clearTokens();
  } catch (error) {
    // Must not stop signOut from ending the session on AuthHub, which makes the leftover tokens useless
    console.warn('Saved session could not be deleted', error);
  }
}

/** The session works without being saved: the user only has to sign in again after closing the app. */
async function rememberTokens(tokens: AuthTokens): Promise<void> {
  try {
    await saveTokens(tokens);
  } catch (error) {
    console.warn('Session could not be saved', error);
  }
}

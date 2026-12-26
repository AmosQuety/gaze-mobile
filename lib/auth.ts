import {
  AuthRequest,
  exchangeCodeAsync,
  makeRedirectUri,
  refreshAsync,
  type DiscoveryDocument,
  type TokenResponse,
} from 'expo-auth-session';

import { promptForCode } from '@/lib/auth-prompt';
import { appConfig } from '@/lib/env';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  /** Milliseconds since 1970, on this device's clock. */
  expiresAt: number;
}

/** AuthHub refused the refresh token, so only a new sign-in helps. A network failure is never reported this way. */
export class SessionEndedError extends Error {
  constructor() {
    super('Your session expired. Please sign in again.');
    this.name = 'SessionEndedError';
  }
}

/** A sign-in problem whose message is written for the user. */
export class SignInError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SignInError';
  }
}

/** What AuthHub sends back, together with the secrets this app made for the same sign-in. */
export interface AuthorizationGrant {
  code: string;
  codeVerifier: string;
  state: string;
}

const DEFAULT_LIFETIME_SECONDS = 900;
const SCOPES = ['openid', 'profile', 'email'];

const authHub: DiscoveryDocument = {
  authorizationEndpoint: `${appConfig.authHubUrl}/oauth/authorize`,
  tokenEndpoint: `${appConfig.authHubUrl}/oauth/token`,
};

/**
 * The address AuthHub sends the user back to: gaze://auth/callback in an installed app, or http://<host>/auth/callback
 * on the web. AuthHub accepts only addresses registered for the client, compared character by character.
 */
export const redirectUri = makeRedirectUri({ scheme: 'gaze', path: 'auth/callback' });

/**
 * Opens AuthHub and signs the user in. Returns null when they close it or decline. On the web the whole page moves to
 * AuthHub, and the callback route finishes the sign-in instead.
 */
export async function signInWithAuthHub(): Promise<AuthTokens | null> {
  // The library creates the PKCE verifier and the state
  const request = new AuthRequest({ clientId: requireClientId(), redirectUri, scopes: SCOPES });
  const grant = await promptForCode(request, authHub);
  return grant ? exchangeCode(grant) : null;
}

export async function exchangeCode({ code, codeVerifier, state }: AuthorizationGrant): Promise<AuthTokens> {
  const response = await exchangeCodeAsync(
    {
      clientId: requireClientId(),
      code,
      redirectUri,
      // AuthHub also checks the state here, which is not part of standard OAuth
      extraParams: { code_verifier: codeVerifier, state },
    },
    authHub
  );
  return toTokens(response);
}

/** AuthHub replaces the refresh token every time: using an old one again ends the session. */
export async function refreshTokens(refreshToken: string): Promise<AuthTokens> {
  try {
    return toTokens(await refreshAsync({ clientId: requireClientId(), refreshToken }, authHub));
  } catch (error) {
    if (isRefusedByAuthHub(error)) throw new SessionEndedError();
    throw error;
  }
}

/** Ends the session on AuthHub, so the refresh token is useless even if someone copied it. */
export async function revokeSession(refreshToken: string): Promise<void> {
  const response = await fetch(`${appConfig.authHubUrl}/auth/revoke`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: refreshToken }),
  });
  if (!response.ok) {
    throw new Error(`AuthHub answered ${response.status} when ending the session`);
  }
}

function toTokens(response: TokenResponse): AuthTokens {
  if (!response.accessToken || !response.refreshToken) {
    throw new Error('AuthHub returned an incomplete session');
  }
  return {
    accessToken: response.accessToken,
    refreshToken: response.refreshToken,
    expiresAt: Date.now() + (response.expiresIn ?? DEFAULT_LIFETIME_SECONDS) * 1000,
  };
}

function isRefusedByAuthHub(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'invalid_grant';
}

function requireClientId(): string {
  if (!appConfig.authHubClientId) {
    throw new SignInError('Sign-in is not set up: EXPO_PUBLIC_AUTH_HUB_CLIENT_ID is missing.');
  }
  return appConfig.authHubClientId;
}

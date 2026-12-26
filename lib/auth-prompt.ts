import type { AuthRequest, DiscoveryDocument } from 'expo-auth-session';

import type { AuthorizationGrant } from '@/lib/auth';

/** Phones: opens AuthHub in a browser sheet over the app. The web version is in auth-prompt.web.ts. */
export async function promptForCode(
  request: AuthRequest,
  authHub: DiscoveryDocument
): Promise<AuthorizationGrant | null> {
  // Rejects a reply whose state does not match
  const result = await request.promptAsync(authHub);
  if (result.type === 'cancel' || result.type === 'dismiss') return null;
  if (result.type === 'error' && result.params.error === 'access_denied') return null;
  if (result.type !== 'success' || !request.codeVerifier) {
    throw new Error(`AuthHub sign-in ended with "${result.type}"`);
  }
  return { code: result.params.code, codeVerifier: request.codeVerifier, state: request.state };
}

/** Only the web finishes a sign-in on a separate page. */
export function readReturnedGrant(): AuthorizationGrant | null {
  throw new Error('Only the web finishes a sign-in on the callback page');
}

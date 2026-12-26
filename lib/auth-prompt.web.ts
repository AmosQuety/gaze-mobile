import type { AuthRequest, DiscoveryDocument } from 'expo-auth-session';

import type { AuthorizationGrant } from '@/lib/auth';

const PENDING_KEY = 'gaze.auth.pending';

/**
 * Web: moves the whole page to AuthHub. A popup would not work, because AuthHub's Cross-Origin-Opener-Policy header cuts
 * it off from this page. The sign-in continues in readReturnedGrant() on the callback page.
 */
export async function promptForCode(
  request: AuthRequest,
  authHub: DiscoveryDocument
): Promise<AuthorizationGrant | null> {
  const url = await request.makeAuthUrlAsync(authHub);
  // These must survive the page change. They work for this one sign-in only and are removed on return.
  sessionStorage.setItem(PENDING_KEY, JSON.stringify({ codeVerifier: request.codeVerifier, state: request.state }));
  window.location.assign(url);
  return cameBackWithoutAnswer();
}

/** Reads AuthHub's answer from the address of the callback page. Returns null when the user declined. */
export function readReturnedGrant(): AuthorizationGrant | null {
  const pending = sessionStorage.getItem(PENDING_KEY);
  sessionStorage.removeItem(PENDING_KEY);
  if (!pending) throw new Error('No sign-in was started in this tab');

  const { codeVerifier, state } = JSON.parse(pending) as Omit<AuthorizationGrant, 'code'>;
  const answer = new URLSearchParams(window.location.search);
  // A different state means this answer belongs to a sign-in that this tab did not start
  if (answer.get('state') !== state) throw new Error('The state in the AuthHub answer does not match');
  if (answer.get('error') === 'access_denied') return null;

  const code = answer.get('code');
  if (!code) throw new Error(`AuthHub sent no code: ${answer.get('error') ?? 'no reason given'}`);
  return { code, codeVerifier, state };
}

/** Settles only if the user presses Back and the browser shows this same page again, still waiting. */
function cameBackWithoutAnswer(): Promise<null> {
  return new Promise((resolve) => {
    window.addEventListener('pageshow', () => resolve(null), { once: true });
  });
}

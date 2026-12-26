import type { AuthTokens } from '@/lib/auth';

/**
 * Browsers have no secure storage: anything in localStorage can be read by an injected script. So on the web the tokens
 * live only in memory, and reloading the page means signing in again.
 */
export async function loadTokens(): Promise<AuthTokens | null> {
  return null;
}

export async function saveTokens(_tokens: AuthTokens): Promise<void> {}

export async function clearTokens(): Promise<void> {}

import * as SecureStore from 'expo-secure-store';

import type { AuthTokens } from '@/lib/auth';

const KEY = 'gaze.auth.tokens';

// Keeps the tokens on this device: they are not copied into an iCloud or iTunes backup
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

/** Keeps the tokens in the iOS Keychain or Android Keystore. The web version is in token-storage.web.ts. */
export async function loadTokens(): Promise<AuthTokens | null> {
  const saved = await SecureStore.getItemAsync(KEY, OPTIONS);
  return saved ? (JSON.parse(saved) as AuthTokens) : null;
}

export async function saveTokens(tokens: AuthTokens): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(tokens), OPTIONS);
}

export async function clearTokens(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY, OPTIONS);
}

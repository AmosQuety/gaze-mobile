import { openBrowserAsync } from 'expo-web-browser';

import { appConfig } from '@/lib/env';

// Must match the scheme in app.json, and be identical in both OAuth steps
const REDIRECT_URI = 'gaze://auth/callback';

export interface AuthHubTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  id_token?: string;
  token_type?: string;
}

export interface AuthHubAuthorizeResult {
  type: 'success' | 'cancel' | 'error';
  url?: string;
  errorCode?: string;
  errorDescription?: string;
}

export async function openAuthHubLogin(): Promise<AuthHubAuthorizeResult> {
  const authUrl = `${appConfig.authHubUrl}/oauth/authorize?client_id=gaze-mobile&redirect_uri=${encodeURIComponent(REDIRECT_URI)}&response_type=code&scope=openid+profile+email&code_challenge=demo-challenge&code_challenge_method=S256`;

  try {
    await openBrowserAsync(authUrl);
    return {
      type: 'success',
      url: REDIRECT_URI,
    };
  } catch (error) {
    return {
      type: 'error',
      errorCode: error instanceof Error ? error.message : 'unknown',
      errorDescription: error instanceof Error ? error.message : 'unknown',
    };
  }
}

export async function exchangeCodeForToken(code: string): Promise<AuthHubTokenResponse> {
  const response = await fetch(`${appConfig.authHubUrl}/oauth/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: 'gaze-mobile',
      redirect_uri: REDIRECT_URI,
    }).toString(),
  });

  if (!response.ok) {
    throw new Error('AuthHub token exchange failed');
  }

  return (await response.json()) as AuthHubTokenResponse;
}

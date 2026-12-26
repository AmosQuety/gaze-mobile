import { useMemo } from 'react';

export interface AuthSessionState {
  isAuthenticated: boolean;
  userId: string | null;
  accessToken: string | null;
}

export function useAuthSession(): AuthSessionState {
  return useMemo(
    () => ({
      isAuthenticated: false,
      userId: null,
      accessToken: null,
    }),
    []
  );
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export interface AuthProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  profile: AuthProfile;
}

interface AuthState {
  session: AuthSession | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoading: boolean;
  hydrate: () => Promise<void>;
  signInDemo: (profile?: Partial<AuthProfile>) => Promise<void>;
  signOut: () => Promise<void>;
  setSession: (session: AuthSession) => Promise<void>;
}

const STORAGE_KEY = 'gaze-auth-session';

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  isAuthenticated: false,
  isHydrated: false,
  isLoading: false,
  hydrate: async () => {
    if (get().isHydrated) return;

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (!raw) {
        set({ isHydrated: true, isAuthenticated: false, session: null });
        return;
      }

      const parsed = JSON.parse(raw) as AuthSession;
      set({ session: parsed, isAuthenticated: true, isHydrated: true });
    } catch (error) {
      console.warn('Failed to hydrate auth session', error);
      set({ isHydrated: true, isAuthenticated: false, session: null });
    }
  },
  signInDemo: async (profile) => {
    const demoProfile: AuthProfile = {
      id: profile?.id ?? 'demo-user',
      email: profile?.email ?? 'demo@gaze.app',
      name: profile?.name ?? 'Demo Romantic',
      avatarUrl: profile?.avatarUrl,
    };

    const session: AuthSession = {
      accessToken: 'demo-access-token',
      refreshToken: 'demo-refresh-token',
      expiresAt: Date.now() + 1000 * 60 * 60 * 24,
      profile: demoProfile,
    };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    set({ session, isAuthenticated: true, isLoading: false });
  },
  signOut: async () => {
    await AsyncStorage.removeItem(STORAGE_KEY);
    set({ session: null, isAuthenticated: false, isLoading: false });
  },
  setSession: async (session) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    set({ session, isAuthenticated: true, isLoading: false });
  },
}));

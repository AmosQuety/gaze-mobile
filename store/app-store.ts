import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';

interface AppStoreState {
  themeMode: ThemeMode;
  onboardingComplete: boolean;
  hasCompletedProfile: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setOnboardingComplete: (value: boolean) => void;
  setHasCompletedProfile: (value: boolean) => void;
}

export const useAppStore = create<AppStoreState>((set) => ({
  themeMode: 'system',
  onboardingComplete: false,
  hasCompletedProfile: false,
  setThemeMode: (mode) => set({ themeMode: mode }),
  setOnboardingComplete: (value) => set({ onboardingComplete: value }),
  setHasCompletedProfile: (value) => set({ hasCompletedProfile: value }),
}));

import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';

interface AppStoreState {
  themeMode: ThemeMode;
  onboardingComplete: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setOnboardingComplete: (value: boolean) => void;
}

export const useAppStore = create<AppStoreState>((set) => ({
  themeMode: 'system',
  onboardingComplete: false,
  setThemeMode: (mode) => set({ themeMode: mode }),
  setOnboardingComplete: (value) => set({ onboardingComplete: value }),
}));

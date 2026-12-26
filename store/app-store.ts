import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark' | 'system';

interface AppStoreState {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}

export const useAppStore = create<AppStoreState>((set) => ({
  themeMode: 'system',
  setThemeMode: (mode) => set({ themeMode: mode }),
}));

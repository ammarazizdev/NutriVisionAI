import AsyncStorage from '@react-native-async-storage/async-storage';
import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';

/**
 * Non-sensitive app-level flags persisted in AsyncStorage.
 * (Auth tokens are NOT stored here — see services/auth in Phase 3.)
 */
interface AppState {
  hasSeenWelcome: boolean;
  hydrated: boolean;
  markWelcomeSeen: () => void;
  resetWelcome: () => void;
  setHydrated: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    set => ({
      hasSeenWelcome: false,
      hydrated: false,
      markWelcomeSeen: () => set({hasSeenWelcome: true}),
      resetWelcome: () => set({hasSeenWelcome: false}),
      setHydrated: () => set({hydrated: true}),
    }),
    {
      name: 'nv-app',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: s => ({hasSeenWelcome: s.hasSeenWelcome}),
      onRehydrateStorage: () => state => state?.setHydrated(),
    },
  ),
);

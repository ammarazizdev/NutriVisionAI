import AsyncStorage from '@react-native-async-storage/async-storage';
import {create} from 'zustand';
import {createJSONStorage, persist} from 'zustand/middleware';
import {authApi, type AuthResult, type User} from '../features/auth/api';
import {ApiError, setAuthBridge} from '../services/api/client';
import {queryClient} from '../services/queryClient';
import {tokenStorage} from '../services/tokenStorage';

export type AuthStatus = 'booting' | 'signedOut' | 'signedIn';

interface AuthState {
  status: AuthStatus;
  /** Cached public profile (name, email…) so the app opens offline. Not a secret. */
  user: User | null;
  /** In memory only. */
  accessToken: string | null;
  accessExpiresAt: number;
  /** Shown once on the login screen after a forced sign-out. */
  signOutReason: string | null;

  bootstrap: () => Promise<void>;
  applySession: (r: AuthResult) => Promise<void>;
  setUser: (u: User) => void;
  refreshSession: () => Promise<string | null>;
  signOut: (reason?: string) => Promise<void>;
  clearSignOutReason: () => void;
}

/** Refresh this long before the access token actually expires. */
const EXPIRY_SKEW_MS = 30_000;

let refreshInFlight: Promise<string | null> | null = null;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      status: 'booting',
      user: null,
      accessToken: null,
      accessExpiresAt: 0,
      signOutReason: null,

      async bootstrap() {
        if (!useAuthStore.persist.hasHydrated()) await useAuthStore.persist.rehydrate();
        const stored = await tokenStorage.getRefreshToken();
        if (!stored) {
          set({status: 'signedOut', user: null, accessToken: null});
          return;
        }
        try {
          const token = await get().refreshSession();
          if (!token) return; // refreshSession already signed out
          set({status: 'signedIn'});
        } catch {
          // Offline / server down: keep the session; requests will refresh later.
          set({status: get().user ? 'signedIn' : 'signedOut'});
        }
      },

      async applySession({user, tokens}) {
        await tokenStorage.setRefreshToken(tokens.refreshToken);
        set({
          status: 'signedIn',
          user,
          accessToken: tokens.accessToken,
          accessExpiresAt: Date.now() + tokens.accessTokenExpiresIn * 1000,
          signOutReason: null,
        });
      },

      setUser(user) {
        set({user});
      },

      /**
       * Single-flight: concurrent callers share one refresh, because the
       * server treats a second use of the same refresh token as theft.
       * Resolves null (and signs out) when the session is no longer valid;
       * throws ApiError on network failure (session kept).
       */
      refreshSession() {
        refreshInFlight ??= (async () => {
          try {
            const stored = await tokenStorage.getRefreshToken();
            if (!stored) {
              await get().signOut();
              return null;
            }
            const result = await authApi.refresh(stored);
            await get().applySession(result);
            return result.tokens.accessToken;
          } catch (e) {
            if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
              await get().signOut(
                e.code === 'REFRESH_REUSED'
                  ? 'For your security you were signed out. Please log in again.'
                  : 'Your session has ended. Please log in again.',
              );
              return null;
            }
            throw e;
          } finally {
            refreshInFlight = null;
          }
        })();
        return refreshInFlight;
      },

      async signOut(reason) {
        const stored = await tokenStorage.getRefreshToken();
        await tokenStorage.clear();
        set({status: 'signedOut', user: null, accessToken: null, accessExpiresAt: 0, signOutReason: reason ?? null});
        queryClient.clear();
        // Best effort: revoke server-side. Not awaited for a snappy UI.
        if (stored && !reason) authApi.logout(stored).catch(() => undefined);
      },

      clearSignOutReason() {
        set({signOutReason: null});
      },
    }),
    {
      name: 'nv-auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: s => ({user: s.user}),
    },
  ),
);

setAuthBridge({
  getAccessToken: () => {
    const {accessToken, accessExpiresAt} = useAuthStore.getState();
    return accessToken && Date.now() < accessExpiresAt - EXPIRY_SKEW_MS ? accessToken : null;
  },
  refresh: () => useAuthStore.getState().refreshSession(),
});

import * as Keychain from 'react-native-keychain';

/**
 * The refresh token lives in the OS keystore (Android Keystore / iOS
 * Keychain), never in AsyncStorage. The access token is kept only in memory.
 */
const SERVICE = 'com.nutrivision.ai.session';

export const tokenStorage = {
  async getRefreshToken(): Promise<string | null> {
    try {
      const creds = await Keychain.getGenericPassword({service: SERVICE});
      return creds ? creds.password : null;
    } catch {
      // Keystore can become unreadable (e.g. device lock-screen reset). Treat as signed out.
      return null;
    }
  },

  async setRefreshToken(token: string): Promise<void> {
    await Keychain.setGenericPassword('refresh', token, {
      service: SERVICE,
      accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    });
  },

  async clear(): Promise<void> {
    await Keychain.resetGenericPassword({service: SERVICE}).catch(() => undefined);
  },
};

import {Platform} from 'react-native';

/**
 * API base URL.
 *
 * Debug on Android: `localhost` works because we run
 * `adb reverse tcp:4000 tcp:4000` (same trick as Metro on 8081), which also
 * works on real devices over USB. The iOS simulator shares the host network.
 * Release builds must point at the deployed HTTPS API (Phase 10).
 */
const DEV_API_URL = Platform.select({
  android: 'http://localhost:4000/api',
  default: 'http://localhost:4000/api',
});

const PROD_API_URL = 'https://api.nutrivision.app/api';

export const config = {
  apiUrl: __DEV__ ? DEV_API_URL : PROD_API_URL,
  requestTimeoutMs: 20_000,
} as const;

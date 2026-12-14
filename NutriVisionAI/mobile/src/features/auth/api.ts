import {api} from '../../services/api/client';

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  emailVerifiedAt?: string;
  avatarUrl?: string;
  onboardingCompleted: boolean;
  timezone: string;
  profile?: Record<string, unknown>;
  createdAt: string;
}

export interface SessionTokens {
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}

export interface AuthResult {
  user: User;
  tokens: SessionTokens;
}

const deviceTimezone = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
};

/** Raw endpoints. Screens go through the auth store, which handles tokens. */
export const authApi = {
  register: (b: {name: string; email: string; password: string}) =>
    api.post<AuthResult>('/auth/register', {...b, timezone: deviceTimezone()}, {auth: false}),
  login: (b: {email: string; password: string}) => api.post<AuthResult>('/auth/login', b, {auth: false}),
  refresh: (refreshToken: string) => api.post<AuthResult>('/auth/refresh', {refreshToken}, {auth: false}),
  logout: (refreshToken: string) => api.post<void>('/auth/logout', {refreshToken}, {auth: false}),
  forgotPassword: (email: string) => api.post<{message: string}>('/auth/forgot-password', {email}, {auth: false}),
  resetPassword: (b: {email: string; code: string; password: string}) =>
    api.post<AuthResult>('/auth/reset-password', b, {auth: false}),
  verifyEmail: (code: string) => api.post<{user: User}>('/auth/verify-email', {code}),
  resendVerification: () => api.post<{sent: boolean; alreadyVerified: boolean}>('/auth/verify-email/resend'),
  me: () => api.get<{user: User}>('/users/me'),
};

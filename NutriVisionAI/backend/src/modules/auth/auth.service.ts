import bcrypt from 'bcryptjs';
import {env} from '../../config/env.js';
import {logger} from '../../lib/logger.js';
import {passwordResetEmail, sendMail, verificationEmail} from '../../lib/mailer.js';
import {
  hashOtp,
  hashToken,
  newFamilyId,
  newOtp,
  newRefreshToken,
  safeEqualHex,
  signAccessToken,
} from '../../lib/tokens.js';
import {RefreshTokenModel, UserModel, UserPreferencesModel, type UserDoc} from '../../models/index.js';
import {AppError} from '../../utils/AppError.js';

export interface ClientMeta {
  ip?: string;
  userAgent?: string;
}

export interface SessionTokens {
  accessToken: string;
  accessTokenExpiresIn: number;
  refreshToken: string;
  refreshTokenExpiresAt: string;
}

export interface AuthResult {
  user: Record<string, unknown>;
  tokens: SessionTokens;
}

type OtpPurpose = 'verify' | 'reset';
const OTP_FIELD = {verify: 'emailVerification', reset: 'passwordReset'} as const;

// Compared against when the email is unknown, so login takes the same time
// whether or not the account exists.
let dummyHash: string | undefined;
const getDummyHash = async () => (dummyHash ??= await bcrypt.hash('not-a-real-password-0', env().BCRYPT_ROUNDS));

export const publicUser = (u: UserDoc) => u.toJSON() as Record<string, unknown>;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, env().BCRYPT_ROUNDS);
}

/* ───────────── Sessions ───────────── */

async function issueSession(userId: string, meta: ClientMeta, family = newFamilyId()): Promise<SessionTokens> {
  const e = env();
  const refreshToken = newRefreshToken();
  const expiresAt = new Date(Date.now() + e.REFRESH_TOKEN_TTL_DAYS * 86_400_000);
  await RefreshTokenModel.create({
    user: userId,
    tokenHash: hashToken(refreshToken),
    family,
    expiresAt,
    createdByIp: meta.ip?.slice(0, 64),
    userAgent: meta.userAgent?.slice(0, 512),
  });
  const access = signAccessToken(userId, family);
  return {
    accessToken: access.token,
    accessTokenExpiresIn: access.expiresIn,
    refreshToken,
    refreshTokenExpiresAt: expiresAt.toISOString(),
  };
}

async function revokeFamily(family: string, reason: 'logout' | 'reuse_detected') {
  await RefreshTokenModel.updateMany(
    {family, revokedAt: {$exists: false}},
    {$set: {revokedAt: new Date(), revokedReason: reason}},
  );
}

async function revokeAllForUser(userId: string, reason: 'logout' | 'password_changed') {
  await RefreshTokenModel.updateMany(
    {user: userId, revokedAt: {$exists: false}},
    {$set: {revokedAt: new Date(), revokedReason: reason}},
  );
}

/* ───────────── One-time codes ───────────── */

/** Generates, stores (hashed) and emails a code. Returns false if still in cooldown. */
async function sendOtp(user: UserDoc, purpose: OtpPurpose): Promise<boolean> {
  const e = env();
  const field = OTP_FIELD[purpose];
  const existing = user.get(field) as {sentAt?: Date} | undefined;
  if (existing?.sentAt && Date.now() - existing.sentAt.getTime() < e.OTP_RESEND_COOLDOWN_SECONDS * 1000) {
    return false;
  }
  const code = newOtp();
  const userId = String(user._id);
  await UserModel.updateOne(
    {_id: user._id},
    {
      $set: {
        [field]: {
          codeHash: hashOtp(code, purpose, userId),
          expiresAt: new Date(Date.now() + e.OTP_TTL_MINUTES * 60_000),
          attempts: 0,
          sentAt: new Date(),
        },
      },
    },
  );
  const mail =
    purpose === 'verify'
      ? verificationEmail(user.email, user.name, code, e.OTP_TTL_MINUTES)
      : passwordResetEmail(user.email, user.name, code, e.OTP_TTL_MINUTES);
  await sendMail(mail);
  return true;
}

/**
 * Checks a code. Wrong guesses count against `OTP_MAX_ATTEMPTS`; after that
 * the code is dead and a new one must be requested.
 */
async function checkOtp(userId: string, purpose: OtpPurpose, code: string): Promise<void> {
  const e = env();
  const field = OTP_FIELD[purpose];
  const user = await UserModel.findById(userId).select(`+${field}`);
  const otp = user?.get(field) as {codeHash: string; expiresAt: Date; attempts: number} | undefined;

  if (!otp?.codeHash || otp.expiresAt.getTime() < Date.now()) {
    throw new AppError(400, 'CODE_EXPIRED', 'This code has expired. Request a new one.');
  }
  if (otp.attempts >= e.OTP_MAX_ATTEMPTS) {
    throw new AppError(400, 'CODE_LOCKED', 'Too many wrong attempts. Request a new code.');
  }
  if (!safeEqualHex(hashOtp(code, purpose, userId), otp.codeHash)) {
    await UserModel.updateOne({_id: userId}, {$inc: {[`${field}.attempts`]: 1}});
    const left = e.OTP_MAX_ATTEMPTS - otp.attempts - 1;
    throw new AppError(400, 'CODE_INVALID', 'That code is not correct.', {attemptsLeft: Math.max(0, left)});
  }
}

/* ───────────── Public operations ───────────── */

export async function register(
  input: {name: string; email: string; password: string; timezone?: string},
  meta: ClientMeta,
): Promise<AuthResult> {
  if (await UserModel.exists({email: input.email})) {
    throw AppError.conflict('An account with this email already exists', 'EMAIL_TAKEN');
  }
  const user = await UserModel.create({
    name: input.name,
    email: input.email,
    passwordHash: await hashPassword(input.password),
    ...(input.timezone ? {timezone: input.timezone} : {}),
    lastLoginAt: new Date(),
  });
  await UserPreferencesModel.create({user: user._id});

  // Registration must not fail just because email delivery did.
  await sendOtp(user, 'verify').catch(err => logger.error({err, userId: String(user._id)}, 'Verification email failed'));

  const tokens = await issueSession(String(user._id), meta);
  return {user: publicUser(user), tokens};
}

export async function login(input: {email: string; password: string}, meta: ClientMeta): Promise<AuthResult> {
  const user = await UserModel.findOne({email: input.email}).select('+passwordHash');
  const ok = await bcrypt.compare(input.password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !ok) {
    throw AppError.unauthorized('Email or password is incorrect', 'INVALID_CREDENTIALS');
  }
  if (user.status !== 'active') {
    throw new AppError(403, 'ACCOUNT_DISABLED', 'This account has been disabled');
  }
  user.lastLoginAt = new Date();
  await user.save();
  const tokens = await issueSession(String(user._id), meta);
  return {user: publicUser(user), tokens};
}

/**
 * Rotates a refresh token. Presenting an already-rotated token means it was
 * copied: the whole session family is revoked and the user must log in again.
 */
export async function refresh(refreshToken: string, meta: ClientMeta): Promise<AuthResult> {
  const tokenHash = hashToken(refreshToken);
  const stored = await RefreshTokenModel.findOne({tokenHash});

  if (!stored) throw AppError.unauthorized('Session not found', 'REFRESH_INVALID');

  if (stored.revokedAt) {
    if (stored.revokedReason === 'rotated') {
      await revokeFamily(stored.family, 'reuse_detected');
      logger.warn({userId: String(stored.user), family: stored.family}, 'Refresh token reuse detected');
      throw AppError.unauthorized('Session ended for your security. Please log in again.', 'REFRESH_REUSED');
    }
    throw AppError.unauthorized('Session has ended', 'REFRESH_INVALID');
  }
  if (stored.expiresAt.getTime() <= Date.now()) {
    throw AppError.unauthorized('Session expired', 'REFRESH_EXPIRED');
  }

  const user = await UserModel.findById(stored.user);
  if (!user || user.status !== 'active') {
    await revokeFamily(stored.family, 'logout');
    throw AppError.unauthorized('Account is not available', 'ACCOUNT_UNAVAILABLE');
  }

  const next = newRefreshToken();
  const nextHash = hashToken(next);
  // Conditional update: of two concurrent refreshes, only one wins.
  const claimed = await RefreshTokenModel.findOneAndUpdate(
    {_id: stored._id, revokedAt: {$exists: false}},
    {$set: {revokedAt: new Date(), revokedReason: 'rotated', replacedBy: nextHash, lastUsedAt: new Date()}},
  );
  if (!claimed) {
    await revokeFamily(stored.family, 'reuse_detected');
    throw AppError.unauthorized('Session ended for your security. Please log in again.', 'REFRESH_REUSED');
  }

  const e = env();
  const expiresAt = new Date(Date.now() + e.REFRESH_TOKEN_TTL_DAYS * 86_400_000);
  await RefreshTokenModel.create({
    user: user._id,
    tokenHash: nextHash,
    family: stored.family,
    expiresAt,
    createdByIp: meta.ip?.slice(0, 64),
    userAgent: meta.userAgent?.slice(0, 512),
  });
  const access = signAccessToken(String(user._id), stored.family);
  return {
    user: publicUser(user),
    tokens: {
      accessToken: access.token,
      accessTokenExpiresIn: access.expiresIn,
      refreshToken: next,
      refreshTokenExpiresAt: expiresAt.toISOString(),
    },
  };
}

/** Ends one session. Idempotent: unknown tokens succeed silently. */
export async function logout(refreshToken: string): Promise<void> {
  const stored = await RefreshTokenModel.findOne({tokenHash: hashToken(refreshToken)}).select('family');
  if (stored) await revokeFamily(stored.family, 'logout');
}

export async function logoutAll(userId: string): Promise<void> {
  await revokeAllForUser(userId, 'logout');
}

export async function resendVerification(userId: string): Promise<{sent: boolean; alreadyVerified: boolean}> {
  const user = await UserModel.findById(userId).select('+emailVerification');
  if (!user) throw AppError.notFound('User');
  if (user.emailVerified) return {sent: false, alreadyVerified: true};
  const sent = await sendOtp(user, 'verify');
  if (!sent) throw AppError.tooMany('Please wait a minute before requesting another code');
  return {sent: true, alreadyVerified: false};
}

export async function verifyEmail(userId: string, code: string): Promise<Record<string, unknown>> {
  const current = await UserModel.findById(userId);
  if (!current) throw AppError.notFound('User');
  if (current.emailVerified) return publicUser(current);

  await checkOtp(userId, 'verify', code);
  const user = await UserModel.findByIdAndUpdate(
    userId,
    {$set: {emailVerified: true, emailVerifiedAt: new Date()}, $unset: {emailVerification: 1}},
    {returnDocument: 'after'},
  );
  return publicUser(user!);
}

/** Always succeeds, so the response never reveals whether an email is registered. */
export async function forgotPassword(email: string): Promise<void> {
  const user = await UserModel.findOne({email}).select('+passwordReset');
  if (!user || user.status !== 'active') return;
  await sendOtp(user, 'reset').catch(err => logger.error({err, userId: String(user._id)}, 'Reset email failed'));
}

export async function resetPassword(
  input: {email: string; code: string; password: string},
  meta: ClientMeta,
): Promise<AuthResult> {
  const user = await UserModel.findOne({email: input.email});
  if (!user || user.status !== 'active') {
    // Same response as a wrong code for an unknown email.
    throw new AppError(400, 'CODE_INVALID', 'That code is not correct.');
  }
  const userId = String(user._id);
  await checkOtp(userId, 'reset', input.code);

  await UserModel.updateOne(
    {_id: user._id},
    {
      $set: {
        passwordHash: await hashPassword(input.password),
        passwordChangedAt: new Date(),
        // Receiving the code proves ownership of the mailbox.
        emailVerified: true,
        emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
      },
      $unset: {passwordReset: 1, emailVerification: 1},
    },
  );
  await revokeAllForUser(userId, 'password_changed');

  const fresh = (await UserModel.findById(userId))!;
  const tokens = await issueSession(userId, meta);
  return {user: publicUser(fresh), tokens};
}

/** Changes the password and signs out every other device; returns a new session for this one. */
export async function changePassword(
  userId: string,
  input: {currentPassword: string; newPassword: string},
  meta: ClientMeta,
): Promise<AuthResult> {
  const user = await UserModel.findById(userId).select('+passwordHash');
  if (!user) throw AppError.notFound('User');
  if (!(await bcrypt.compare(input.currentPassword, user.passwordHash))) {
    throw new AppError(400, 'INVALID_PASSWORD', 'Current password is incorrect', [
      {path: 'currentPassword', message: 'Current password is incorrect'},
    ]);
  }
  user.passwordHash = await hashPassword(input.newPassword);
  user.passwordChangedAt = new Date();
  await user.save();
  await revokeAllForUser(userId, 'password_changed');
  const tokens = await issueSession(userId, meta);
  return {user: publicUser(user), tokens};
}

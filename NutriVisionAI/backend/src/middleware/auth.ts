import type {RequestHandler} from 'express';
import jwt from 'jsonwebtoken';
import {verifyAccessToken} from '../lib/tokens.js';
import {RefreshTokenModel, UserModel} from '../models/index.js';
import {AppError} from '../utils/AppError.js';

/**
 * Requires `Authorization: Bearer <access token>`.
 *
 * Besides the JWT signature, it checks that the account is still active, the
 * token predates no password change, and its session was not logged out —
 * so logout and password resets take effect immediately, not after 15 minutes.
 */
export const requireAuth: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return next(AppError.unauthorized());
  }

  let claims;
  try {
    claims = verifyAccessToken(header.slice(7).trim());
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return next(AppError.unauthorized('Access token expired', 'TOKEN_EXPIRED'));
    }
    return next(AppError.unauthorized('Invalid access token', 'TOKEN_INVALID'));
  }

  const [user, liveSession] = await Promise.all([
    UserModel.findById(claims.sub).select('status passwordChangedAt').lean(),
    RefreshTokenModel.exists({
      user: claims.sub,
      family: claims.sid,
      revokedAt: {$exists: false},
      expiresAt: {$gt: new Date()},
    }),
  ]);

  if (!user || user.status !== 'active') {
    return next(AppError.unauthorized('Account is not available', 'ACCOUNT_UNAVAILABLE'));
  }
  // JWT iat has second precision.
  if (user.passwordChangedAt && Math.floor(user.passwordChangedAt.getTime() / 1000) > claims.iat) {
    return next(AppError.unauthorized('Session ended after a password change', 'SESSION_REVOKED'));
  }
  if (!liveSession) {
    return next(AppError.unauthorized('Session has ended', 'SESSION_REVOKED'));
  }

  req.auth = {userId: claims.sub, sessionFamily: claims.sid};
  next();
};

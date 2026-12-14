import {createHash, createHmac, randomBytes, randomInt, randomUUID, timingSafeEqual} from 'node:crypto';
import jwt from 'jsonwebtoken';
import {env} from '../config/env.js';

const ISSUER = 'nutrivision-api';
const AUDIENCE = 'nutrivision-app';

export interface AccessClaims {
  sub: string;
  /** Refresh-token family (one per login session). */
  sid: string;
  iat: number;
  exp: number;
}

export function signAccessToken(userId: string, family: string): {token: string; expiresIn: number} {
  const e = env();
  const token = jwt.sign({sid: family}, e.JWT_ACCESS_SECRET, {
    subject: userId,
    expiresIn: e.ACCESS_TOKEN_TTL_SECONDS,
    issuer: ISSUER,
    audience: AUDIENCE,
    algorithm: 'HS256',
  });
  return {token, expiresIn: e.ACCESS_TOKEN_TTL_SECONDS};
}

/** Throws a jsonwebtoken error when invalid or expired. */
export function verifyAccessToken(token: string): AccessClaims {
  const claims = jwt.verify(token, env().JWT_ACCESS_SECRET, {
    issuer: ISSUER,
    audience: AUDIENCE,
    algorithms: ['HS256'],
  });
  if (typeof claims === 'string' || !claims.sub || typeof claims.sid !== 'string') {
    throw new jwt.JsonWebTokenError('Malformed token');
  }
  return claims as AccessClaims;
}

/** Opaque refresh token: 256 bits of randomness. Only its hash is stored. */
export function newRefreshToken(): string {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function newFamilyId(): string {
  return randomUUID();
}

/** 6-digit numeric code, uniformly distributed. */
export function newOtp(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

/** Keyed hash so a database leak doesn't expose a 10^6 brute-forceable code. */
export function hashOtp(code: string, purpose: 'verify' | 'reset', userId: string): string {
  return createHmac('sha256', env().JWT_REFRESH_SECRET).update(`${purpose}:${userId}:${code}`).digest('hex');
}

export function safeEqualHex(a: string, b: string): boolean {
  const ba = Buffer.from(a, 'hex');
  const bb = Buffer.from(b, 'hex');
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

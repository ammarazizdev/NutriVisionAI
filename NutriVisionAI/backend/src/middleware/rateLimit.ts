import type {Request} from 'express';
import {ipKeyGenerator, rateLimit} from 'express-rate-limit';
import {env} from '../config/env.js';
import {AppError} from '../utils/AppError.js';

/**
 * Per-route limiter for sensitive endpoints. Uses the in-process store, which
 * is correct for a single API instance; switch to a Redis store before
 * running several instances (Phase 10).
 */
export function limiter(opts: {windowMs: number; limit: number; keyByEmail?: boolean}) {
  return rateLimit({
    windowMs: opts.windowMs,
    limit: opts.limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env().NODE_ENV === 'test',
    keyGenerator: (req: Request) => {
      const ip = ipKeyGenerator(req.ip ?? 'unknown');
      const email = opts.keyByEmail && typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
      return email ? `${ip}|${email}` : ip;
    },
    handler: (_req, _res, next) => next(AppError.tooMany()),
  });
}

/** Login / register: brute-force protection. */
export const credentialLimiter = limiter({windowMs: 15 * 60_000, limit: 10, keyByEmail: true});
/** Emails sent (forgot password, resend verification). */
export const emailLimiter = limiter({windowMs: 60 * 60_000, limit: 6, keyByEmail: true});
/** Code entry and token refresh. */
export const codeLimiter = limiter({windowMs: 15 * 60_000, limit: 20});
export const refreshLimiter = limiter({windowMs: 60_000, limit: 30});

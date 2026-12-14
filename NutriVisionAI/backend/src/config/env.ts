import {z} from 'zod';

/**
 * All configuration comes from environment variables and is validated at boot.
 * The process refuses to start with missing or weak secrets.
 */
const bool = z
  .enum(['true', 'false', '1', '0'])
  .transform(v => v === 'true' || v === '1');

const optionalSecret = z
  .string()
  .trim()
  .transform(v => (v === '' ? undefined : v))
  .optional();

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),

  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  REDIS_URL: z.string().min(1, 'REDIS_URL is required'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
  /** bcrypt work factor. 12 in production; tests lower it for speed. */
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),
  /** Lifetime of emailed 6-digit codes (verification, password reset). */
  OTP_TTL_MINUTES: z.coerce.number().int().positive().default(15),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),
  OTP_RESEND_COOLDOWN_SECONDS: z.coerce.number().int().min(0).default(60),

  /** Comma-separated list. Mobile apps send no Origin, so this only governs browsers. */
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform(v =>
      v
        .split(',')
        .map(s => s.trim())
        .filter(Boolean),
    ),

  // Email (Phase 3)
  SMTP_HOST: optionalSecret,
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: bool.default(false),
  SMTP_USER: optionalSecret,
  SMTP_PASS: optionalSecret,
  MAIL_FROM: z.string().default('NutriVision AI <no-reply@nutrivision.local>'),

  // AI & media (Phase 6+). Optional at boot; the features that need them report 503 if absent.
  OPENAI_API_KEY: optionalSecret,
  OPENAI_VISION_MODEL: z.string().default('gpt-4.1-mini'),
  OPENAI_CHAT_MODEL: z.string().default('gpt-4.1-mini'),
  CLOUDINARY_CLOUD_NAME: optionalSecret,
  CLOUDINARY_API_KEY: optionalSecret,
  CLOUDINARY_API_SECRET: optionalSecret,
  USDA_API_KEY: optionalSecret,
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map(i => `  • ${i.path.join('.')}: ${i.message}`);
    throw new Error(`Invalid environment configuration:\n${lines.join('\n')}`);
  }
  const env = result.data;
  if (env.JWT_ACCESS_SECRET === env.JWT_REFRESH_SECRET) {
    throw new Error('Invalid environment configuration:\n  • JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must differ');
  }
  return env;
}

let cached: Env | undefined;

/** Lazily parsed so tests can set process.env before first use. */
export function env(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}

/** Test helper: forget the cached config after changing process.env. */
export function resetEnvCache(): void {
  cached = undefined;
}

import {z} from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email('Enter a valid email address'));

/**
 * 8+ characters with a letter and a digit. bcrypt only reads the first 72
 * bytes, so longer passwords are refused rather than silently truncated.
 */
export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .refine(p => Buffer.byteLength(p, 'utf8') <= 72, 'Use at most 72 characters')
  .refine(p => /[A-Za-z]/.test(p) && /\d/.test(p), 'Include at least one letter and one number');

export const codeSchema = z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code');

const timezoneSchema = z
  .string()
  .max(64)
  .refine(tz => {
    try {
      new Intl.DateTimeFormat('en-US', {timeZone: tz});
      return true;
    } catch {
      return false;
    }
  }, 'Invalid timezone');

export const registerBody = z.object({
  name: z.string().trim().min(1, 'Enter your name').max(80),
  email: emailSchema,
  password: passwordSchema,
  timezone: timezoneSchema.optional(),
});

/** Login does not re-validate password strength (old passwords stay valid). */
export const loginBody = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password').max(200),
});

export const refreshBody = z.object({refreshToken: z.string().min(20).max(200)});

export const verifyEmailBody = z.object({code: codeSchema});

export const forgotPasswordBody = z.object({email: emailSchema});

export const resetPasswordBody = z.object({
  email: emailSchema,
  code: codeSchema,
  password: passwordSchema,
});

export const changePasswordBody = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: passwordSchema,
  })
  .refine(b => b.currentPassword !== b.newPassword, {
    path: ['newPassword'],
    message: 'Choose a password different from the current one',
  });

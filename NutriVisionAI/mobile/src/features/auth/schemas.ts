import {z} from 'zod';

/** Mirrors backend/src/modules/auth/auth.schemas.ts so errors show before a round-trip. */
export const emailField = z.string().trim().min(1, 'Enter your email').pipe(z.email('Enter a valid email address'));

const utf8Length = (s: string) => {
  let n = 0;
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    n += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
  }
  return n;
};

export const newPasswordField = z
  .string()
  .min(8, 'Use at least 8 characters')
  .refine(p => utf8Length(p) <= 72, 'Use at most 72 characters')
  .refine(p => /[A-Za-z]/.test(p) && /\d/.test(p), 'Include at least one letter and one number');

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, 'Enter your name').max(80, 'Use at most 80 characters'),
    email: emailField,
    password: newPasswordField,
    confirmPassword: z.string(),
  })
  .refine(v => v.password === v.confirmPassword, {path: ['confirmPassword'], message: 'Passwords do not match'});

export const forgotSchema = z.object({email: emailField});

export const resetSchema = z
  .object({
    code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
    password: newPasswordField,
    confirmPassword: z.string(),
  })
  .refine(v => v.password === v.confirmPassword, {path: ['confirmPassword'], message: 'Passwords do not match'});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.input<typeof registerSchema>;
export type ForgotValues = z.infer<typeof forgotSchema>;
export type ResetValues = z.infer<typeof resetSchema>;

/** 0–4 strength score for the meter. */
export function passwordStrength(p: string): 0 | 1 | 2 | 3 | 4 {
  if (!p) return 0;
  let s = 0;
  if (p.length >= 8) s++;
  if (p.length >= 12) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  if (!(/[A-Za-z]/.test(p) && /\d/.test(p))) s = Math.min(s, 1);
  return Math.max(1, s) as 1 | 2 | 3 | 4;
}

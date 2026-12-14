import {Router, type Request} from 'express';
import {requireAuth} from '../../middleware/auth.js';
import {codeLimiter, credentialLimiter, emailLimiter, refreshLimiter} from '../../middleware/rateLimit.js';
import {input, validate} from '../../middleware/validate.js';
import {
  changePasswordBody,
  forgotPasswordBody,
  loginBody,
  refreshBody,
  registerBody,
  resetPasswordBody,
  verifyEmailBody,
} from './auth.schemas.js';
import * as auth from './auth.service.js';

const meta = (req: Request): auth.ClientMeta => ({
  ip: req.ip,
  userAgent: req.get('user-agent') ?? undefined,
});

export const authRouter = Router();

authRouter.post('/register', credentialLimiter, validate({body: registerBody}), async (req, res) => {
  res.status(201).json(await auth.register(input(req, 'body', registerBody), meta(req)));
});

authRouter.post('/login', credentialLimiter, validate({body: loginBody}), async (req, res) => {
  res.json(await auth.login(input(req, 'body', loginBody), meta(req)));
});

authRouter.post('/refresh', refreshLimiter, validate({body: refreshBody}), async (req, res) => {
  res.json(await auth.refresh(input(req, 'body', refreshBody).refreshToken, meta(req)));
});

/** Ends the session that owns this refresh token. No access token needed (it may have expired). */
authRouter.post('/logout', validate({body: refreshBody}), async (req, res) => {
  await auth.logout(input(req, 'body', refreshBody).refreshToken);
  res.status(204).end();
});

authRouter.post('/logout-all', requireAuth, async (req, res) => {
  await auth.logoutAll(req.auth!.userId);
  res.status(204).end();
});

authRouter.post('/verify-email', requireAuth, codeLimiter, validate({body: verifyEmailBody}), async (req, res) => {
  const user = await auth.verifyEmail(req.auth!.userId, input(req, 'body', verifyEmailBody).code);
  res.json({user});
});

authRouter.post('/verify-email/resend', requireAuth, emailLimiter, async (req, res) => {
  res.json(await auth.resendVerification(req.auth!.userId));
});

authRouter.post('/forgot-password', emailLimiter, validate({body: forgotPasswordBody}), async (req, res) => {
  await auth.forgotPassword(input(req, 'body', forgotPasswordBody).email);
  res.status(202).json({message: 'If an account exists for that email, a reset code has been sent.'});
});

authRouter.post('/reset-password', codeLimiter, validate({body: resetPasswordBody}), async (req, res) => {
  res.json(await auth.resetPassword(input(req, 'body', resetPasswordBody), meta(req)));
});

authRouter.post('/change-password', requireAuth, codeLimiter, validate({body: changePasswordBody}), async (req, res) => {
  res.json(await auth.changePassword(req.auth!.userId, input(req, 'body', changePasswordBody), meta(req)));
});

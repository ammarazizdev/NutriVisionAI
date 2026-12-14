import nodemailer, {type Transporter} from 'nodemailer';
import {env} from '../config/env.js';
import {logger} from './logger.js';

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Messages "sent" while NODE_ENV=test, for assertions. */
export const testOutbox: MailMessage[] = [];

let transporter: Transporter | undefined;

function getTransporter(): Transporter | undefined {
  const e = env();
  if (!e.SMTP_HOST) return undefined;
  transporter ??= nodemailer.createTransport({
    host: e.SMTP_HOST,
    port: e.SMTP_PORT,
    secure: e.SMTP_SECURE,
    ...(e.SMTP_USER ? {auth: {user: e.SMTP_USER, pass: e.SMTP_PASS}} : {}),
  });
  return transporter;
}

/**
 * Sends an email. In tests it records to `testOutbox`. Without SMTP settings
 * in development it logs the message instead, so codes are still usable.
 * Production without SMTP is a configuration error and throws.
 */
export async function sendMail(msg: MailMessage): Promise<void> {
  const e = env();
  if (e.NODE_ENV === 'test') {
    testOutbox.push(msg);
    return;
  }
  const t = getTransporter();
  if (!t) {
    if (e.NODE_ENV === 'production') throw new Error('SMTP is not configured');
    logger.warn({to: msg.to, subject: msg.subject, body: msg.text}, 'SMTP not configured — email logged instead');
    return;
  }
  await t.sendMail({from: e.MAIL_FROM, ...msg});
}

const shell = (title: string, intro: string, code: string, outro: string) => `<!doctype html>
<html><body style="margin:0;background:#EEF0ED;font-family:Arial,Helvetica,sans-serif;color:#111410">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:480px;background:#ffffff;border-radius:20px;padding:32px">
<tr><td>
<div style="font-weight:800;font-size:18px;margin-bottom:24px"><span style="color:#6FA82A">&#10022;</span> NutriVision AI</div>
<h1 style="font-size:22px;margin:0 0 12px">${title}</h1>
<p style="font-size:15px;line-height:22px;color:#5B6158;margin:0 0 24px">${intro}</p>
<div style="font-size:32px;font-weight:800;letter-spacing:10px;background:#0E2412;color:#B9F36B;border-radius:14px;padding:18px;text-align:center">${code}</div>
<p style="font-size:13px;line-height:20px;color:#7D847A;margin:24px 0 0">${outro}</p>
</td></tr></table></td></tr></table></body></html>`;

export function verificationEmail(to: string, name: string, code: string, ttlMinutes: number): MailMessage {
  const intro = `Hi ${escapeHtml(name)}, enter this code in the app to verify your email address.`;
  const outro = `The code expires in ${ttlMinutes} minutes. If you didn't create an account, you can ignore this email.`;
  return {
    to,
    subject: `${code} is your NutriVision verification code`,
    text: `Hi ${name},\n\nYour NutriVision verification code is ${code}.\nIt expires in ${ttlMinutes} minutes.\n\nIf you didn't create an account, ignore this email.`,
    html: shell('Verify your email', intro, code, outro),
  };
}

export function passwordResetEmail(to: string, name: string, code: string, ttlMinutes: number): MailMessage {
  const intro = `Hi ${escapeHtml(name)}, use this code in the app to choose a new password.`;
  const outro = `The code expires in ${ttlMinutes} minutes. If you didn't ask to reset your password, ignore this email — your password stays the same.`;
  return {
    to,
    subject: `${code} is your NutriVision password reset code`,
    text: `Hi ${name},\n\nYour NutriVision password reset code is ${code}.\nIt expires in ${ttlMinutes} minutes.\n\nIf you didn't ask for this, ignore this email.`,
    html: shell('Reset your password', intro, code, outro),
  };
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]!);
}

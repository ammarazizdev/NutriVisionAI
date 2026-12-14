import request from 'supertest';
import {beforeEach, describe, expect, it} from 'vitest';
import {createApp} from '../app.js';
import {testOutbox} from '../lib/mailer.js';
import {signAccessToken} from '../lib/tokens.js';
import {RefreshTokenModel, UserModel, UserPreferencesModel} from '../models/index.js';
import {useTestDb} from './db.js';

useTestDb();
const app = createApp();

const creds = {name: 'Ada Lovelace', email: 'Ada@Example.com', password: 'engine123'};

beforeEach(() => {
  testOutbox.length = 0;
});

async function register(body: Record<string, unknown> = creds) {
  const res = await request(app).post('/api/auth/register').send(body);
  expect(res.status).toBe(201);
  return res.body as {user: {id: string; email: string; emailVerified: boolean}; tokens: Tokens};
}

interface Tokens {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
  refreshTokenExpiresAt: string;
}

const lastCode = () => /(\d{6})/.exec(testOutbox.at(-1)!.text)![1]!;
const bearer = (t: string) => ({authorization: `Bearer ${t}`});

describe('register', () => {
  it('creates the user, preferences, a session and sends a verification code', async () => {
    const body = await register({...creds, timezone: 'Asia/Karachi'});
    expect(body.user.email).toBe('ada@example.com');
    expect(body.user.emailVerified).toBe(false);
    expect(body.user).not.toHaveProperty('passwordHash');
    expect(body.tokens.accessToken).toBeTruthy();
    expect(body.tokens.refreshToken.length).toBeGreaterThanOrEqual(40);
    expect(body.tokens.accessTokenExpiresIn).toBe(900);

    const user = await UserModel.findById(body.user.id).select('+passwordHash +emailVerification');
    expect(user!.passwordHash).not.toBe(creds.password);
    expect(user!.timezone).toBe('Asia/Karachi');
    expect(user!.emailVerification?.codeHash).toMatch(/^[a-f0-9]{64}$/);
    expect(await UserPreferencesModel.countDocuments({user: user!._id})).toBe(1);

    // Only the refresh token's hash is stored.
    const stored = await RefreshTokenModel.findOne({user: user!._id});
    expect(stored!.tokenHash).not.toBe(body.tokens.refreshToken);

    expect(testOutbox).toHaveLength(1);
    expect(testOutbox[0]!.to).toBe('ada@example.com');
    expect(testOutbox[0]!.text).toMatch(/\b\d{6}\b/);
  });

  it('rejects a duplicate email (case-insensitive) with 409 EMAIL_TAKEN', async () => {
    await register();
    const res = await request(app).post('/api/auth/register').send({...creds, email: 'ADA@example.com'});
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_TAKEN');
  });

  it.each([
    [{...creds, email: 'not-an-email'}, 'email'],
    [{...creds, password: 'short1'}, 'password'],
    [{...creds, password: 'onlyletters'}, 'password'],
    [{...creds, password: '12345678'}, 'password'],
    [{...creds, password: `a1${'x'.repeat(80)}`}, 'password'],
    [{...creds, name: '  '}, 'name'],
    [{...creds, timezone: 'Mars/Olympus'}, 'timezone'],
  ])('validates input (%#)', async (body, field) => {
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.map((d: {path: string}) => d.path)).toContain(field);
  });
});

describe('login', () => {
  it('returns a session for correct credentials (email case-insensitive)', async () => {
    await register();
    const res = await request(app).post('/api/auth/login').send({email: ' ADA@example.com ', password: creds.password});
    expect(res.status).toBe(200);
    expect(res.body.user.name).toBe('Ada Lovelace');
    expect(res.body.tokens.refreshToken).toBeTruthy();
  });

  it('gives the same 401 for a wrong password and an unknown email', async () => {
    await register();
    const wrong = await request(app).post('/api/auth/login').send({email: creds.email, password: 'wrongpass1'});
    const unknown = await request(app).post('/api/auth/login').send({email: 'nobody@example.com', password: 'whatever1'});
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknown.body.error).toMatchObject({code: wrong.body.error.code, message: wrong.body.error.message});
  });

  it('refuses disabled accounts', async () => {
    const {user} = await register();
    await UserModel.updateOne({_id: user.id}, {status: 'disabled'});
    const res = await request(app).post('/api/auth/login').send(creds);
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('ACCOUNT_DISABLED');
  });
});

describe('protected routes', () => {
  it('GET /api/users/me requires a valid bearer token', async () => {
    const {tokens, user} = await register();
    expect((await request(app).get('/api/users/me')).status).toBe(401);
    expect((await request(app).get('/api/users/me').set(bearer('garbage'))).body.error.code).toBe('TOKEN_INVALID');

    const ok = await request(app).get('/api/users/me').set(bearer(tokens.accessToken));
    expect(ok.status).toBe(200);
    expect(ok.body.user.id).toBe(user.id);
  });

  it('reports TOKEN_EXPIRED for an expired access token', async () => {
    const {user, tokens} = await register();
    const family = (await RefreshTokenModel.findOne({user: user.id}))!.family;
    const {resetEnvCache} = await import('../config/env.js');
    process.env.ACCESS_TOKEN_TTL_SECONDS = '1';
    resetEnvCache();
    const short = signAccessToken(user.id, family).token;
    delete process.env.ACCESS_TOKEN_TTL_SECONDS;
    resetEnvCache();
    await new Promise(r => setTimeout(r, 2100));
    const res = await request(app).get('/api/users/me').set(bearer(short));
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('TOKEN_EXPIRED');
    expect(tokens.accessToken).not.toBe(short);
  });

  it('PATCH /api/users/me updates name and timezone, rejects unknown fields', async () => {
    const {tokens} = await register();
    const res = await request(app)
      .patch('/api/users/me')
      .set(bearer(tokens.accessToken))
      .send({name: 'Ada K.', timezone: 'Europe/London'});
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({name: 'Ada K.', timezone: 'Europe/London'});

    const bad = await request(app).patch('/api/users/me').set(bearer(tokens.accessToken)).send({emailVerified: true});
    expect(bad.status).toBe(400);
  });
});

describe('refresh rotation', () => {
  it('rotates: new tokens work, the old refresh token is spent', async () => {
    const {tokens} = await register();
    const res = await request(app).post('/api/auth/refresh').send({refreshToken: tokens.refreshToken});
    expect(res.status).toBe(200);
    expect(res.body.tokens.refreshToken).not.toBe(tokens.refreshToken);

    const me = await request(app).get('/api/users/me').set(bearer(res.body.tokens.accessToken));
    expect(me.status).toBe(200);
  });

  it('detects reuse of a rotated token and revokes the whole session family', async () => {
    const {tokens} = await register();
    const first = await request(app).post('/api/auth/refresh').send({refreshToken: tokens.refreshToken});
    const newRefresh = first.body.tokens.refreshToken as string;
    const newAccess = first.body.tokens.accessToken as string;

    // Attacker replays the old token.
    const replay = await request(app).post('/api/auth/refresh').send({refreshToken: tokens.refreshToken});
    expect(replay.status).toBe(401);
    expect(replay.body.error.code).toBe('REFRESH_REUSED');

    // The legitimate holder's newer token is now dead too…
    const legit = await request(app).post('/api/auth/refresh').send({refreshToken: newRefresh});
    expect(legit.status).toBe(401);
    // …and so is its access token.
    const me = await request(app).get('/api/users/me').set(bearer(newAccess));
    expect(me.status).toBe(401);
    expect(me.body.error.code).toBe('SESSION_REVOKED');
  });

  it('only one of two concurrent refreshes with the same token succeeds', async () => {
    const {tokens} = await register();
    const results = await Promise.all([
      request(app).post('/api/auth/refresh').send({refreshToken: tokens.refreshToken}),
      request(app).post('/api/auth/refresh').send({refreshToken: tokens.refreshToken}),
    ]);
    expect(results.filter(r => r.status === 200).length).toBeLessThanOrEqual(1);
    expect(results.some(r => r.status === 401)).toBe(true);
  });

  it('rejects unknown and expired refresh tokens', async () => {
    const {tokens, user} = await register();
    const unknown = await request(app).post('/api/auth/refresh').send({refreshToken: 'x'.repeat(43)});
    expect(unknown.body.error.code).toBe('REFRESH_INVALID');

    await RefreshTokenModel.updateMany({user: user.id}, {expiresAt: new Date(Date.now() - 1000)});
    const expired = await request(app).post('/api/auth/refresh').send({refreshToken: tokens.refreshToken});
    expect(expired.status).toBe(401);
    expect(expired.body.error.code).toBe('REFRESH_EXPIRED');
  });

  it('keeps separate logins as separate families', async () => {
    const a = await register();
    const b = await request(app).post('/api/auth/login').send(creds);
    const families = await RefreshTokenModel.distinct('family', {user: a.user.id});
    expect(families).toHaveLength(2);
    expect(b.status).toBe(200);
  });
});

describe('logout', () => {
  it('ends only that session; access token stops working immediately', async () => {
    const a = await register();
    const b = (await request(app).post('/api/auth/login').send(creds)).body as {tokens: Tokens};

    const out = await request(app).post('/api/auth/logout').send({refreshToken: a.tokens.refreshToken});
    expect(out.status).toBe(204);

    expect((await request(app).get('/api/users/me').set(bearer(a.tokens.accessToken))).status).toBe(401);
    expect((await request(app).post('/api/auth/refresh').send({refreshToken: a.tokens.refreshToken})).status).toBe(401);
    // Other device unaffected.
    expect((await request(app).get('/api/users/me').set(bearer(b.tokens.accessToken))).status).toBe(200);
  });

  it('is idempotent for unknown tokens', async () => {
    const res = await request(app).post('/api/auth/logout').send({refreshToken: 'y'.repeat(43)});
    expect(res.status).toBe(204);
  });

  it('logout-all ends every session', async () => {
    const a = await register();
    const b = (await request(app).post('/api/auth/login').send(creds)).body as {tokens: Tokens};
    const res = await request(app).post('/api/auth/logout-all').set(bearer(a.tokens.accessToken));
    expect(res.status).toBe(204);
    expect((await request(app).get('/api/users/me').set(bearer(b.tokens.accessToken))).status).toBe(401);
  });
});

describe('email verification', () => {
  it('verifies with the emailed code', async () => {
    const {tokens} = await register();
    const code = lastCode();
    const res = await request(app).post('/api/auth/verify-email').set(bearer(tokens.accessToken)).send({code});
    expect(res.status).toBe(200);
    expect(res.body.user.emailVerified).toBe(true);
    expect(res.body.user.emailVerifiedAt).toBeTruthy();
  });

  it('counts wrong attempts and locks the code after the limit', async () => {
    const {tokens} = await register();
    const code = lastCode();
    const wrong = code === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) {
      const r = await request(app).post('/api/auth/verify-email').set(bearer(tokens.accessToken)).send({code: wrong});
      expect(r.body.error.code).toBe('CODE_INVALID');
      expect(r.body.error.details.attemptsLeft).toBe(4 - i);
    }
    const locked = await request(app).post('/api/auth/verify-email').set(bearer(tokens.accessToken)).send({code});
    expect(locked.body.error.code).toBe('CODE_LOCKED');
  });

  it('rejects an expired code', async () => {
    const {tokens, user} = await register();
    const code = lastCode();
    await UserModel.updateOne({_id: user.id}, {'emailVerification.expiresAt': new Date(Date.now() - 1000)});
    const res = await request(app).post('/api/auth/verify-email').set(bearer(tokens.accessToken)).send({code});
    expect(res.body.error.code).toBe('CODE_EXPIRED');
  });

  it('resend issues a new code that replaces the old one', async () => {
    const {tokens} = await register();
    const old = lastCode();
    const res = await request(app).post('/api/auth/verify-email/resend').set(bearer(tokens.accessToken));
    expect(res.body).toEqual({sent: true, alreadyVerified: false});
    expect(testOutbox).toHaveLength(2);
    const fresh = lastCode();
    if (fresh !== old) {
      const stale = await request(app).post('/api/auth/verify-email').set(bearer(tokens.accessToken)).send({code: old});
      expect(stale.body.error.code).toBe('CODE_INVALID');
    }
    const ok = await request(app).post('/api/auth/verify-email').set(bearer(tokens.accessToken)).send({code: fresh});
    expect(ok.status).toBe(200);
  });
});

describe('password reset', () => {
  it('forgot-password gives the same answer for known and unknown emails, mails only real users', async () => {
    await register();
    testOutbox.length = 0;
    const known = await request(app).post('/api/auth/forgot-password').send({email: creds.email});
    const unknown = await request(app).post('/api/auth/forgot-password').send({email: 'ghost@example.com'});
    expect(known.status).toBe(202);
    expect(unknown.status).toBe(202);
    expect(known.body).toEqual(unknown.body);
    expect(testOutbox).toHaveLength(1);
    expect(testOutbox[0]!.subject).toMatch(/reset/i);
  });

  it('resets the password, revokes old sessions, verifies email, returns a new session', async () => {
    const {tokens} = await register();
    await request(app).post('/api/auth/forgot-password').send({email: creds.email});
    const code = lastCode();

    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({email: creds.email, code, password: 'newEngine456'});
    expect(res.status).toBe(200);
    expect(res.body.user.emailVerified).toBe(true);
    expect(res.body.tokens.accessToken).toBeTruthy();

    expect((await request(app).get('/api/users/me').set(bearer(tokens.accessToken))).status).toBe(401);
    expect((await request(app).post('/api/auth/refresh').send({refreshToken: tokens.refreshToken})).status).toBe(401);
    expect((await request(app).get('/api/users/me').set(bearer(res.body.tokens.accessToken))).status).toBe(200);

    expect((await request(app).post('/api/auth/login').send(creds)).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({...creds, password: 'newEngine456'})).status).toBe(200);

    // The code is single-use.
    const again = await request(app)
      .post('/api/auth/reset-password')
      .send({email: creds.email, code, password: 'another789'});
    expect(again.body.error.code).toBe('CODE_EXPIRED');
  });

  it('rejects a wrong code and an unknown email the same way', async () => {
    await register();
    await request(app).post('/api/auth/forgot-password').send({email: creds.email});
    const code = lastCode();
    const wrong = code === '123456' ? '654321' : '123456';
    const a = await request(app).post('/api/auth/reset-password').send({email: creds.email, code: wrong, password: 'newEngine456'});
    const b = await request(app).post('/api/auth/reset-password').send({email: 'ghost@example.com', code, password: 'newEngine456'});
    expect(a.body.error.code).toBe('CODE_INVALID');
    expect(b.body.error.code).toBe('CODE_INVALID');
  });
});

describe('change password', () => {
  it('requires the current password and signs out other devices', async () => {
    const a = await register();
    const b = (await request(app).post('/api/auth/login').send(creds)).body as {tokens: Tokens};

    const bad = await request(app)
      .post('/api/auth/change-password')
      .set(bearer(a.tokens.accessToken))
      .send({currentPassword: 'nope12345', newPassword: 'newEngine456'});
    expect(bad.body.error.code).toBe('INVALID_PASSWORD');

    const ok = await request(app)
      .post('/api/auth/change-password')
      .set(bearer(a.tokens.accessToken))
      .send({currentPassword: creds.password, newPassword: 'newEngine456'});
    expect(ok.status).toBe(200);
    expect((await request(app).get('/api/users/me').set(bearer(b.tokens.accessToken))).status).toBe(401);
    expect((await request(app).get('/api/users/me').set(bearer(ok.body.tokens.accessToken))).status).toBe(200);
  });
});

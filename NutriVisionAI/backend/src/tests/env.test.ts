import {describe, expect, it} from 'vitest';
import {parseEnv} from '../config/env.js';

const base = {
  MONGODB_URI: 'mongodb://localhost:27027/x',
  REDIS_URL: 'redis://localhost:6389',
  JWT_ACCESS_SECRET: 'a'.repeat(32),
  JWT_REFRESH_SECRET: 'b'.repeat(32),
};

describe('env validation', () => {
  it('applies defaults', () => {
    const e = parseEnv(base);
    expect(e.PORT).toBe(4000);
    expect(e.ACCESS_TOKEN_TTL_SECONDS).toBe(900);
    expect(e.CORS_ORIGINS).toEqual([]);
    expect(e.OPENAI_API_KEY).toBeUndefined();
  });

  it('rejects missing database URI', () => {
    const {MONGODB_URI: _omit, ...rest} = base;
    expect(() => parseEnv(rest)).toThrow(/MONGODB_URI/);
  });

  it('rejects weak JWT secrets', () => {
    expect(() => parseEnv({...base, JWT_ACCESS_SECRET: 'short'})).toThrow(/at least 32/);
  });

  it('rejects identical access and refresh secrets', () => {
    expect(() => parseEnv({...base, JWT_REFRESH_SECRET: base.JWT_ACCESS_SECRET})).toThrow(/must differ/);
  });

  it('parses CORS list and treats empty optional secrets as absent', () => {
    const e = parseEnv({...base, CORS_ORIGINS: 'https://a.app, https://b.app', OPENAI_API_KEY: ''});
    expect(e.CORS_ORIGINS).toEqual(['https://a.app', 'https://b.app']);
    expect(e.OPENAI_API_KEY).toBeUndefined();
  });
});

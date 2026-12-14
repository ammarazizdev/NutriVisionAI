import {loginSchema, passwordStrength, registerSchema, resetSchema} from '../src/features/auth/schemas';

const valid = {name: 'Ada', email: 'ada@example.com', password: 'engine123', confirmPassword: 'engine123'};

describe('auth form schemas', () => {
  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it.each([
    [{email: 'nope'}, 'email'],
    [{password: 'short1', confirmPassword: 'short1'}, 'password'],
    [{password: 'lettersonly', confirmPassword: 'lettersonly'}, 'password'],
    [{confirmPassword: 'different1'}, 'confirmPassword'],
    [{name: '   '}, 'name'],
  ])('rejects %j on %s', (patch, field) => {
    const r = registerSchema.safeParse({...valid, ...patch});
    expect(r.success).toBe(false);
    expect(r.error!.issues.map(i => i.path[0])).toContain(field);
  });

  it('login only needs a non-empty password', () => {
    expect(loginSchema.safeParse({email: 'a@b.co', password: 'x'}).success).toBe(true);
    expect(loginSchema.safeParse({email: 'a@b.co', password: ''}).success).toBe(false);
  });

  it('reset needs a 6-digit code', () => {
    const base = {password: 'engine123', confirmPassword: 'engine123'};
    expect(resetSchema.safeParse({...base, code: '123456'}).success).toBe(true);
    expect(resetSchema.safeParse({...base, code: '12345'}).success).toBe(false);
    expect(resetSchema.safeParse({...base, code: '12a456'}).success).toBe(false);
  });

  it('scores password strength', () => {
    expect(passwordStrength('')).toBe(0);
    expect(passwordStrength('abcdefgh')).toBe(1);
    expect(passwordStrength('engine123')).toBe(1);
    expect(passwordStrength('Engine123')).toBe(2);
    expect(passwordStrength('Engine123!xyz')).toBe(4);
  });
});

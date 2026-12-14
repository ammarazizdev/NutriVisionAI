/**
 * Test environment. Uses the docker-compose MongoDB/Redis with a dedicated
 * database so tests never touch development data.
 */
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.MONGODB_URI ??= 'mongodb://localhost:27027/nutrivision_test';
process.env.REDIS_URL ??= 'redis://localhost:6389/15';
process.env.JWT_ACCESS_SECRET ??= 'test-access-secret-test-access-secret-0001';
process.env.JWT_REFRESH_SECRET ??= 'test-refresh-secret-test-refresh-secret-01';
process.env.BCRYPT_ROUNDS ??= '4';
process.env.OTP_RESEND_COOLDOWN_SECONDS ??= '0';

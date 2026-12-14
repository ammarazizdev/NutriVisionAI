import {Router} from 'express';
import {isDbReady} from '../../lib/db.js';
import {isRedisReady} from '../../lib/redis.js';

export const healthRouter = Router();

/** Liveness: the process is up. */
healthRouter.get('/live', (_req, res) => {
  res.json({status: 'ok'});
});

/** Readiness: dependencies are reachable. 503 when any is down. */
healthRouter.get('/', (_req, res) => {
  const checks = {mongo: isDbReady(), redis: isRedisReady()};
  const ok = Object.values(checks).every(Boolean);
  res.status(ok ? 200 : 503).json({
    status: ok ? 'ok' : 'degraded',
    checks,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

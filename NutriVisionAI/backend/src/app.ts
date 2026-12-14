import {randomUUID} from 'node:crypto';
import cors from 'cors';
import express, {type Express, type RequestHandler} from 'express';
import {rateLimit} from 'express-rate-limit';
import helmet from 'helmet';
import {pinoHttp} from 'pino-http';
import {env} from './config/env.js';
import {logger} from './lib/logger.js';
import {errorHandler, notFoundHandler} from './middleware/error.js';
import {authRouter} from './modules/auth/auth.routes.js';
import {healthRouter} from './modules/health/health.routes.js';
import {usersRouter} from './modules/users/users.routes.js';

export function createApp(): Express {
  const e = env();
  const app = express();

  app.disable('x-powered-by');
  if (e.TRUST_PROXY > 0) app.set('trust proxy', e.TRUST_PROXY);

  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const incoming = req.headers['x-request-id'];
        const id = typeof incoming === 'string' && incoming.length <= 64 ? incoming : randomUUID();
        res.setHeader('x-request-id', id);
        return id;
      },
      autoLogging: e.NODE_ENV !== 'test',
    }) as unknown as RequestHandler,
  );
  app.use(helmet() as unknown as RequestHandler);
  app.use(
    cors({
      // Native apps send no Origin header and are unaffected; browsers must be allow-listed.
      origin: (origin, cb) => cb(null, !origin || e.CORS_ORIGINS.includes(origin)),
      credentials: false,
    }),
  );
  app.use(express.json({limit: '1mb'}) as unknown as RequestHandler);

  app.use('/api/health', healthRouter);

  // Global per-IP ceiling; stricter per-route limits are added on auth & AI routes.
  app.use(
    '/api',
    rateLimit({
      windowMs: 60_000,
      limit: 300,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      skip: () => e.NODE_ENV === 'test',
    }),
  );

  app.use('/api/auth', authRouter);
  app.use('/api/users', usersRouter);
  // Later phases: /api/food (6) · /api/meals (7) · /api/nutrition (5/7) · /api/ai (8)

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

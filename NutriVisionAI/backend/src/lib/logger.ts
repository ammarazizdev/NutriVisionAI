import {pino} from 'pino';
import {env} from '../config/env.js';

const e = env();

export const logger = pino({
  level: e.LOG_LEVEL,
  base: {service: 'nutrivision-api'},
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      '*.password',
      '*.passwordHash',
      '*.refreshToken',
      '*.token',
      '*.code',
    ],
    censor: '[redacted]',
  },
  ...(e.NODE_ENV === 'development'
    ? {transport: {target: 'pino-pretty', options: {colorize: true, translateTime: 'HH:MM:ss'}}}
    : {}),
});

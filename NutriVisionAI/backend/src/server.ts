import type {Server} from 'node:http';
import {createApp} from './app.js';
import {env} from './config/env.js';
import {connectDb, disconnectDb} from './lib/db.js';
import {logger} from './lib/logger.js';
import {connectRedis, disconnectRedis} from './lib/redis.js';
import * as models from './models/index.js';

async function main() {
  const e = env();
  await connectDb(e.MONGODB_URI);
  // Build indexes declared on the schemas (idempotent).
  await Promise.all(
    Object.values(models)
      .filter((m): m is typeof models.UserModel => typeof m === 'function' && 'syncIndexes' in m)
      .map(m => m.createIndexes()),
  );
  await connectRedis(e.REDIS_URL);

  const app = createApp();
  const server: Server = app.listen(e.PORT, () => {
    logger.info({port: e.PORT, env: e.NODE_ENV}, 'NutriVision API listening');
  });

  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({signal}, 'Shutting down');
    server.close();
    await Promise.allSettled([disconnectDb(), disconnectRedis()]);
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('unhandledRejection', err => logger.error({err}, 'Unhandled rejection'));
}

main().catch(err => {
  logger.fatal({err}, 'Failed to start');
  process.exit(1);
});

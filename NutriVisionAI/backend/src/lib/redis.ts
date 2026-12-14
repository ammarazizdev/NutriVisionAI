import {Redis} from 'ioredis';
import {logger} from './logger.js';

let client: Redis | undefined;

/**
 * Shared Redis connection (rate limiting, health). BullMQ creates its own
 * connections from the same URL because workers need blocking commands.
 */
export function getRedis(url: string): Redis {
  if (!client) {
    client = new Redis(url, {
      // Required by BullMQ for blocking connections; harmless for normal use.
      maxRetriesPerRequest: null,
      lazyConnect: true,
    });
    client.on('error', err => logger.error({err}, 'Redis error'));
  }
  return client;
}

export async function connectRedis(url: string): Promise<Redis> {
  const r = getRedis(url);
  if (r.status === 'wait') await r.connect();
  await r.ping();
  logger.info('Redis connected');
  return r;
}

export async function disconnectRedis(): Promise<void> {
  if (client) {
    await client.quit().catch(() => client?.disconnect());
    client = undefined;
  }
}

export function isRedisReady(): boolean {
  return client?.status === 'ready';
}

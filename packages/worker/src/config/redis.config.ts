import Redis, { RedisOptions } from 'ioredis';

const options: RedisOptions = {
  maxRetriesPerRequest: null,
};

// Export a configured IORedis instance suitable for BullMQ
export const redisConfig = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, options)
  : new Redis({
      ...options,
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
    });

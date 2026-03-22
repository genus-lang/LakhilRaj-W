import { RedisOptions } from 'ioredis';

// Parse Redis URL if provided
const parseRedisUrl = (url: string): RedisOptions => {
  try {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: parseInt(parsed.port || '6379'),
      password: parsed.password || undefined,
      username: parsed.username || undefined,
      db: parsed.pathname ? parseInt(parsed.pathname.slice(1)) : undefined,
    };
  } catch (e) {
    return {};
  }
};

const options: RedisOptions = {
  maxRetriesPerRequest: null,
};

// Export configured IORedis options suitable for Bull
export const redisConfig: RedisOptions = {
  ...options,
  ...(process.env.REDIS_URL ? parseRedisUrl(process.env.REDIS_URL) : {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
  })
};

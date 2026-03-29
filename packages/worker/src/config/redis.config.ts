import Redis, { RedisOptions } from 'ioredis';

// Parse Redis URL if provided
const parseRedisUrl = (url: string): RedisOptions => {
  try {
    const parsed = new URL(url);
    const dbPath = parsed.pathname.slice(1);
    const dbNum = dbPath ? parseInt(dbPath, 10) : 0;

    return {
      host: parsed.hostname,
      port: parseInt(parsed.port || '6379'),
      password: parsed.password || undefined,
      username: parsed.username || undefined,
      db: isNaN(dbNum) ? 0 : dbNum,
      family: 0, // Railway private networking uses IPv6
      ...(url.startsWith('rediss://') ? { tls: { rejectUnauthorized: false } } : {})
    };
  } catch {
    return {};
  }
};

const options: RedisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  family: 0,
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

// Shared connections for Bull queues to avoid reaching "max number of clients" connection limit on Redis free tiers.
const sharedClient = new Redis(redisConfig);
const sharedSubscriber = new Redis(redisConfig);

export const createRedisClient = (type: string) => {
  switch (type) {
    case 'client':
      return sharedClient;
    case 'subscriber':
      return sharedSubscriber;
    case 'bclient':
      return new Redis(redisConfig);
    default:
      return new Redis(redisConfig);
  }
};

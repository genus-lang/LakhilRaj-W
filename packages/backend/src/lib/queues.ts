import Queue from 'bull';
import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL;

const connectionOptions = {
    family: 0,
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
};

const sharedClient = redisUrl ? new Redis(redisUrl, connectionOptions) : new Redis({
    ...connectionOptions,
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
});

const sharedSubscriber = redisUrl ? new Redis(redisUrl, connectionOptions) : new Redis({
    ...connectionOptions,
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
});

const createRedisClient = (type: string) => {
  switch (type) {
    case 'client':
      return sharedClient;
    case 'subscriber':
      return sharedSubscriber;
    case 'bclient':
      return redisUrl ? new Redis(redisUrl, connectionOptions) : new Redis({
          ...connectionOptions,
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
          password: process.env.REDIS_PASSWORD,
      });
    default:
      return sharedClient;
  }
};

export const emailQueue = new Queue('email', {
  createClient: createRedisClient as any,
});

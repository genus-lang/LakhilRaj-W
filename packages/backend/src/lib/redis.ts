import Redis, { RedisOptions } from 'ioredis';
import { logger } from '../utils/logger';

const redisOptions: RedisOptions = {
  family: 0, // Railway private networking uses IPv6
  retryStrategy: times => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
};

const redisClient = process.env.REDIS_URL
  ? new Redis(process.env.REDIS_URL, redisOptions)
  : new Redis({
      ...redisOptions,
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
    });

redisClient.on('connect', () => {
  logger.info('Redis connected');
});

redisClient.on('error', err => {
  logger.error('Redis error:', err);
});

export default redisClient;

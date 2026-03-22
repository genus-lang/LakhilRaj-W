import dotenv from 'dotenv';
import Redis from 'ioredis';
import { logger } from './utils/logger';
import { redisConfig } from './config/redis.config';

dotenv.config();

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 5000;

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const checkRedisConnection = async (): Promise<boolean> => {
  const testClient = new Redis({
    ...redisConfig,
    maxRetriesPerRequest: 1,
    retryStrategy: () => null, // Don't auto-retry
    lazyConnect: true,
  });

  try {
    await testClient.connect();
    await testClient.ping();
    await testClient.quit();
    return true;
  } catch {
    try {
      await testClient.quit();
    } catch {
      /* ignore */
    }
    return false;
  }
};

const startWorker = async () => {
  logger.info('Starting worker service...');

  // Check Redis connectivity with retries
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    logger.info(`Checking Redis connection (attempt ${attempt}/${MAX_RETRIES})...`);
    const connected = await checkRedisConnection();

    if (connected) {
      logger.info('Redis connection verified!');
      break;
    }

    if (attempt === MAX_RETRIES) {
      logger.error('='.repeat(60));
      logger.error('Could not connect to Redis!');
      logger.error('');
      logger.error('To start Redis, run:');
      logger.error('  docker compose up redis -d');
      logger.error('');
      logger.error('Or install Redis locally.');
      logger.error('Worker will NOT start without Redis.');
      logger.error('='.repeat(60));
      process.exit(1);
    }

    logger.warn(`Redis not available, retrying in ${RETRY_DELAY_MS / 1000}s...`);
    await sleep(RETRY_DELAY_MS);
  }

  try {
    // Dynamic imports after Redis is confirmed available
    const { emailQueue } = await import('./queues/email.queue');
    const { orderQueue } = await import('./queues/order.queue');
    const { donationQueue } = await import('./queues/donation.queue');
    const { reportQueue } = await import('./queues/report.queue');
    const { initWorkers } = await import('./workers');

    // Initialize all workers
    await initWorkers();

    logger.info('Worker service started successfully');
    logger.info(`Environment: ${process.env.NODE_ENV}`);
    logger.info('Listening for jobs...');

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully`);
      await emailQueue.close();
      await orderQueue.close();
      await donationQueue.close();
      await reportQueue.close();
      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (error) {
    logger.error('Failed to start worker:', error);
    process.exit(1);
  }
};

startWorker();

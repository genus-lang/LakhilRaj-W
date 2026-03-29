import Queue from 'bull';
import { createRedisClient } from '../config/redis.config';

export const orderQueue = new Queue('order', {
  createClient: createRedisClient,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  },
});

orderQueue.on('error', error => {
  console.error('Order queue error:', error);
});

orderQueue.on('failed', (job, error) => {
  console.error(`Order job ${job.id} failed:`, error);
});

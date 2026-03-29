import Queue from 'bull';
import { createRedisClient } from '../config/redis.config';

export const reportQueue = new Queue('report', {
  createClient: createRedisClient,
  defaultJobOptions: {
    attempts: 2,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
    timeout: 300000, // 5 minutes
  },
});

reportQueue.on('error', error => {
  console.error('Report queue error:', error);
});

reportQueue.on('failed', (job, error) => {
  console.error(`Report job ${job.id} failed:`, error);
});

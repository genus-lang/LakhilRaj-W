import Queue from 'bull';
import { createRedisClient } from '../config/redis.config';

export const emailQueue = new Queue('email', {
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

emailQueue.on('error', error => {
  console.error('Email queue error:', error);
});

emailQueue.on('failed', (job, error) => {
  console.error(`Email job ${job.id} failed:`, error);
});

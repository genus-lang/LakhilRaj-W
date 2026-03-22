import Queue from 'bull';
import { redisConfig } from '../config/redis.config';

export const donationQueue = new Queue('donation', {
  redis: redisConfig,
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

donationQueue.on('error', error => {
  console.error('Donation queue error:', error);
});

donationQueue.on('failed', (job, error) => {
  console.error(`Donation job ${job.id} failed:`, error);
});

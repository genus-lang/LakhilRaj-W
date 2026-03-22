import emailWorker from './email.worker';
import orderWorker from './order.worker';
import donationWorker from './donation.worker';
import reportWorker from './report.worker';
import { logger } from '../utils/logger';

export const initWorkers = async () => {
  logger.info('Initializing workers...');

  // Initialize all workers
  emailWorker();
  orderWorker();
  donationWorker();
  reportWorker();

  logger.info('All workers initialized');
};

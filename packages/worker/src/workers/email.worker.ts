import { emailQueue } from '../queues/email.queue';
import { sendEmail } from '../services/email.service';
import { logger } from '../utils/logger';

export default function emailWorker() {
  emailQueue.process('send-email', async job => {
    const { to, subject, template, data } = job.data;

    logger.info(`Processing email job: ${job.id}`);

    try {
      await sendEmail({ to, subject, template, data });
      logger.info(`Email sent successfully: ${job.id}`);
      return { success: true };
    } catch (error) {
      logger.error(`Failed to send email: ${job.id}`, error);
      throw error;
    }
  });

  emailQueue.process('send-bulk-email', async job => {
    const { recipients, subject, template, data } = job.data;

    logger.info(`Processing bulk email job: ${job.id} (${recipients.length} recipients)`);

    const results = {
      success: 0,
      failed: 0,
    };

    for (const recipient of recipients) {
      try {
        await sendEmail({ to: recipient, subject, template, data });
        results.success++;
      } catch (error) {
        logger.error(`Failed to send email to ${recipient}`, error);
        results.failed++;
      }
    }

    logger.info(`Bulk email job completed: ${job.id}`, results);
    return results;
  });

  logger.info('Email worker initialized');
}

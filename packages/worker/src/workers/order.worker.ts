import { orderQueue } from '../queues/order.queue';
import { logger } from '../utils/logger';
import { emailQueue } from '../queues/email.queue';

export default function orderWorker() {
  orderQueue.process('process-order', async job => {
    const { orderId, userId } = job.data;

    logger.info(`Processing order: ${orderId}`);

    try {
      // TODO: Implement order processing logic
      // - Update inventory
      // - Process payment
      // - Generate invoice
      // - Send confirmation email

      await emailQueue.add('send-email', {
        to: 'user@example.com', // Get from user data
        subject: 'Order Confirmation',
        template: 'order-confirmation',
        data: { orderId },
      });

      logger.info(`Order processed successfully: ${orderId}`);
      return { success: true };
    } catch (error) {
      logger.error(`Failed to process order: ${orderId}`, error);
      throw error;
    }
  });

  orderQueue.process('update-order-status', async job => {
    const { orderId, status } = job.data;

    logger.info(`Updating order status: ${orderId} -> ${status}`);

    try {
      // TODO: Update order status in database
      // Send status update email

      logger.info(`Order status updated: ${orderId}`);
      return { success: true };
    } catch (error) {
      logger.error(`Failed to update order status: ${orderId}`, error);
      throw error;
    }
  });

  logger.info('Order worker initialized');
}

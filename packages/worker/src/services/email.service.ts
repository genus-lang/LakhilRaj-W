import { Resend } from 'resend';
import { logger } from '../utils/logger';
import { renderTemplate } from '../utils/template-renderer';

interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

const resend = new Resend(process.env.RESEND_API_KEY || 're_test');

export const sendEmail = async ({ to, subject, template, data }: EmailOptions) => {
  try {
    const html = renderTemplate(template, data);

    const { data: resendData, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'noreply@resend.dev',
      to: [to],
      subject,
      html,
    });

    if (error) {
      throw error;
    }

    logger.info(`Email sent via Resend: ${resendData?.id}`);
    return resendData;
  } catch (error) {
    logger.error('Failed to send email via Resend:', error);
    throw error;
  }
};

// Verify email configuration on startup
export const verifyEmailConfig = async () => {
  if (!process.env.RESEND_API_KEY) {
    logger.error('RESEND_API_KEY is not set');
  } else {
    logger.info('Resend API Key found');
  }
};

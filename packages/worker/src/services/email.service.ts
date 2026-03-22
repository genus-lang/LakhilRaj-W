import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';
import { renderTemplate } from '../utils/template-renderer';

interface EmailOptions {
  to: string;
  subject: string;
  template: string;
  data: Record<string, any>;
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export const sendEmail = async ({ to, subject, template, data }: EmailOptions) => {
  try {
    const html = renderTemplate(template, data);

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@ngo-platform.com',
      to,
      subject,
      html,
    });

    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Failed to send email:', error);
    throw error;
  }
};

// Verify email configuration on startup
export const verifyEmailConfig = async () => {
  try {
    await transporter.verify();
    logger.info('Email configuration verified');
  } catch (error) {
    logger.error('Email configuration error:', error);
  }
};

import Handlebars from 'handlebars';

// Email templates
const templates: Record<string, string> = {
  'order-confirmation': `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"></head>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
      <h1>Order Confirmation</h1>
      <p>Thank you for your order!</p>
      <p>Order ID: <strong>{{orderId}}</strong></p>
      <p>We'll send you a shipping confirmation when your order ships.</p>
    </body>
    </html>
  `,
  'donation-receipt': `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"></head>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
      <h1>Thank You for Your Donation!</h1>
      <p>Your generous contribution makes a difference.</p>
      <p>Donation ID: <strong>{{donationId}}</strong></p>
      <p>Amount: <strong>\${{amount}}</strong></p>
      <p>Receipt attached for your records.</p>
    </body>
    </html>
  `,
  welcome: `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"></head>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
      <h1>Welcome to NGO Platform!</h1>
      <p>Hi {{name}},</p>
      <p>Thank you for joining our community.</p>
    </body>
    </html>
  `,
  'verify-email': `
    <!DOCTYPE html>
    <html>
    <head><meta charset="UTF-8"></head>
    <body style="font-family: Arial, sans-serif; padding: 20px;">
      <h1>Verify your Email</h1>
      <p>Hi {{name}},</p>
      <p>Thank you for registering. Please verify your email by clicking the link below:</p>
      <p><a href="{{verificationUrl}}">Verify Email</a></p>
      <p>This link will expire in 24 hours.</p>
    </body>
    </html>
  `,
};

export const renderTemplate = (templateName: string, data: Record<string, any>): string => {
  const templateString = templates[templateName];

  if (!templateString) {
    throw new Error(`Template not found: ${templateName}`);
  }

  const template = Handlebars.compile(templateString);
  return template(data);
};

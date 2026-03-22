import { Request, Response } from 'express';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import { prisma } from '../lib/prisma';
import { Prisma } from '@prisma/client';

// Lazy-init Razorpay so the server still starts even if keys are missing
let razorpayInstance: InstanceType<typeof Razorpay> | null = null;
function getRazorpay() {
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });
  }
  return razorpayInstance;
}

class PaymentController {
  /**
   * POST /api/v1/payments/create-order
   * Creates a Razorpay order and a pending Donation row.
   * Body: { campaignId, amount, donorName, donorEmail, donorPhone, donorPan?, donorAddress?, message?, isAnonymous? }
   */
  createOrder = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.id ?? null;
      const {
        campaignId,
        amount,
        donorName,
        donorEmail,
        donorPhone,
        donorPan,
        donorAddress,
        message,
        isAnonymous,
      } = req.body;

      if (!campaignId || !amount || parseFloat(amount) < 100) {
        return res.status(400).json({
          message: 'campaignId and a minimum amount of ₹100 are required',
        });
      }

      // Validate campaign exists and is active
      const campaign = await prisma.campaign.findFirst({
        where: { id: campaignId, isActive: true },
      });
      if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found or inactive' });
      }

      const amountPaise = Math.round(parseFloat(amount) * 100); // Razorpay expects paise

      // Create Razorpay order
      const razorpay = getRazorpay();
      const rpOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: `donate_${Date.now()}`,
        notes: {
          campaignId,
          campaignTitle: campaign.title,
          donorName: donorName || 'Anonymous',
          donorEmail: donorEmail || '',
        },
      });

      // Create a pending donation record
      const donation = await prisma.donation.create({
        data: {
          userId,
          campaignId,
          amount: parseFloat(amount),
          isAnonymous: !!isAnonymous,
          message: message ?? null,
          donorName: donorName ?? null,
          donorEmail: donorEmail ?? null,
          donorPhone: donorPhone ?? null,
          donorPan: donorPan ?? null,
          donorAddress: donorAddress ?? null,
          razorpayOrderId: rpOrder.id,
          paymentStatus: 'pending',
        },
      });

      return res.status(201).json({
        orderId: rpOrder.id,
        donationId: donation.id,
        amount: amountPaise,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
      });
    } catch (err) {
      console.error('Create Razorpay order failed:', err);
      return res.status(500).json({ message: 'Failed to create payment order' });
    }
  };

  /**
   * POST /api/v1/payments/verify
   * Verifies Razorpay payment signature, marks donation as paid, increments campaign amount.
   * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
   */
  verify = async (req: Request, res: Response) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ message: 'Missing payment verification fields' });
      }

      // Verify signature
      const secret = process.env.RAZORPAY_KEY_SECRET!;
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto.createHmac('sha256', secret).update(body).digest('hex');

      if (expectedSignature !== razorpay_signature) {
        // Mark donation as failed
        await prisma.donation.updateMany({
          where: { razorpayOrderId: razorpay_order_id },
          data: { paymentStatus: 'failed' },
        });
        return res.status(400).json({ message: 'Payment verification failed' });
      }

      // Fetch the Razorpay payment to get method info
      let paymentMethod = 'unknown';
      try {
        const razorpay = getRazorpay();
        const paymentInfo = await razorpay.payments.fetch(razorpay_payment_id);
        paymentMethod = paymentInfo.method || 'unknown'; // upi, card, netbanking, wallet
      } catch (err) {
        // Non-critical — continue
        throw new Error((err as Error)?.message);
      }

      // Update donation & increment campaign in a transaction
      const donation = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        const updated = await tx.donation.update({
          where: { razorpayOrderId: razorpay_order_id },
          data: {
            razorpayPaymentId: razorpay_payment_id,
            paymentStatus: 'paid',
            paymentMethod,
          },
          include: { campaign: { select: { id: true, title: true } } },
        });

        // Increment campaign's currentAmount
        await tx.campaign.update({
          where: { id: updated.campaignId },
          data: { currentAmount: { increment: updated.amount } },
        });

        return updated;
      });

      return res.json({
        success: true,
        message: 'Payment verified successfully',
        donation: {
          id: donation.id,
          amount: donation.amount,
          campaignTitle: donation.campaign.title,
          paymentMethod,
        },
      });
    } catch (err) {
      console.error('Payment verification error:', err);
      return res.status(500).json({ message: 'Payment verification failed' });
    }
  };

  /**
   * POST /api/v1/payments/webhook
   * Razorpay webhook handler (optional — used as a safety net).
   */
  webhook = async (req: Request, res: Response) => {
    try {
      const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
      if (!webhookSecret) {
        return res.status(200).json({ status: 'ok' });
      }

      const signature = req.headers['x-razorpay-signature'] as string;
      const body = JSON.stringify(req.body);

      const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(body)
        .digest('hex');

      if (expectedSignature !== signature) {
        return res.status(400).json({ message: 'Invalid webhook signature' });
      }

      const event = req.body.event;
      const payment = req.body.payload?.payment?.entity;

      if (event === 'payment.captured' && payment) {
        const orderId = payment.order_id;

        // Mark as paid if still pending
        const existing = await prisma.donation.findUnique({
          where: { razorpayOrderId: orderId },
        });

        if (existing && existing.paymentStatus !== 'paid') {
          await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
            await tx.donation.update({
              where: { razorpayOrderId: orderId },
              data: {
                razorpayPaymentId: payment.id,
                paymentStatus: 'paid',
                paymentMethod: payment.method || 'unknown',
              },
            });
            await tx.campaign.update({
              where: { id: existing.campaignId },
              data: { currentAmount: { increment: existing.amount } },
            });
          });
        }
      }

      if (event === 'payment.failed' && payment) {
        await prisma.donation.updateMany({
          where: { razorpayOrderId: payment.order_id },
          data: { paymentStatus: 'failed' },
        });
      }

      return res.status(200).json({ status: 'ok' });
    } catch (err) {
      console.error('Webhook error:', err);
      return res.status(200).json({ status: 'ok' }); // Always return 200 to Razorpay
    }
  };
}

export const paymentController = new PaymentController();

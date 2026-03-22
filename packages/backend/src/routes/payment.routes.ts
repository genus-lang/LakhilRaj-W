import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller';
import { optionalAuth } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

// Create Razorpay order (optionalAuth — logged-in users get their userId linked)
router.post('/create-order', optionalAuth, paymentController.createOrder);

// Verify payment after Razorpay checkout completes
router.post('/verify', paymentController.verify);

// Razorpay webhook endpoint (no auth — Razorpay calls this)
router.post('/webhook', paymentController.webhook);

export default router;

import { Router } from 'express';
import {
  createOrder,
  listOrders,
  getOrder,
  trackOrder,
  updateOrderStatus,
} from '../controllers/order.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

router.get('/track/:orderNumber', trackOrder);
router.post('/', authenticate, createOrder);
router.get('/', authenticate, listOrders);
router.get('/:id', authenticate, getOrder);
router.patch('/:id/status', authenticate, requireRole('ADMIN'), updateOrderStatus);

export default router;

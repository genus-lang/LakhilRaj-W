import { Router } from 'express';
import {
  createBulkOrder,
  listBulkOrders,
  updateBulkOrderStatus,
} from '../controllers/bulkOrder.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

router.post('/', createBulkOrder);
router.get('/', authenticate, requireRole('ADMIN'), listBulkOrders);
router.patch('/:id/status', authenticate, requireRole('ADMIN'), updateBulkOrderStatus);

export default router;

import { Router } from 'express';
import {
  validateCoupon,
  listCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/coupon.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

router.get('/validate', validateCoupon); // public
router.get('/', authenticate, requireRole('ADMIN'), listCoupons);
router.post('/', authenticate, requireRole('ADMIN'), createCoupon);
router.put('/:id', authenticate, requireRole('ADMIN'), updateCoupon);
router.delete('/:id', authenticate, requireRole('ADMIN'), deleteCoupon);

export default router;

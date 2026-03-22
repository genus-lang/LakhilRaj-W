import { Router } from 'express';
import {
  getDashboard,
  getInventory,
  updateStock,
  getRevenueReport,
} from '../controllers/admin.controller';
import { getSettings, updateSettings, getSetting } from '../controllers/settings.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

router.use(authenticate, requireRole('ADMIN'));

router.get('/dashboard', getDashboard);
router.get('/inventory', getInventory);
router.patch('/inventory/:productId/stock', updateStock);
router.get('/reports/revenue', getRevenueReport);

// Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.get('/settings/:key', getSetting);

export default router;

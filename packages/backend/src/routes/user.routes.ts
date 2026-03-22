import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

// Profile
router.get('/profile', authenticate, userController.getProfile);
router.put('/profile', authenticate, userController.updateProfile);

// Addresses
router.get('/addresses', authenticate, userController.getAddresses);
router.post('/addresses', authenticate, userController.createAddress);
router.put('/addresses/:id', authenticate, userController.updateAddress);
router.delete('/addresses/:id', authenticate, userController.deleteAddress);

// Admin user management
router.get('/', authenticate, requireRole('ADMIN'), userController.getAll);
router.get('/:id', authenticate, requireRole('ADMIN'), userController.getById);

export default router;

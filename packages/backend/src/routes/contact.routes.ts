import { Router } from 'express';
import {
  submitContact,
  listContacts,
  updateContactStatus,
} from '../controllers/contact.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

router.post('/', submitContact); // public
router.get('/', authenticate, requireRole('ADMIN'), listContacts);
router.patch('/:id/status', authenticate, requireRole('ADMIN'), updateContactStatus);

export default router;

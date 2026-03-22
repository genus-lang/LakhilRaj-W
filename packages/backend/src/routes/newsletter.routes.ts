import { Router } from 'express';
import { subscribe, unsubscribe, listSubscribers } from '../controllers/newsletter.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

router.post('/subscribe', subscribe); // public
router.post('/unsubscribe', unsubscribe); // public
router.get('/subscribers', authenticate, requireRole('ADMIN'), listSubscribers);

export default router;

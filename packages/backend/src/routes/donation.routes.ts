import { Router } from 'express';
import { donationController } from '../controllers/donation.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

// Campaigns (public read, admin write)
router.get('/campaigns', donationController.getCampaigns);
router.post('/campaigns', authenticate, requireRole('ADMIN'), donationController.createCampaign);
router.put('/campaigns/:id', authenticate, requireRole('ADMIN'), donationController.updateCampaign);

// Donations
router.get('/', donationController.getAll);
router.get('/campaign/:campaignId', donationController.getByCampaign);
router.get('/:id', donationController.getById);
router.post('/', donationController.create);

export default router;

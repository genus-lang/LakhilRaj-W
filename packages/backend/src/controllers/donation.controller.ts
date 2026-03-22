import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

class DonationController {
  // GET /api/v1/donations
  getAll = async (req: Request, res: Response) => {
    try {
      const { page = '1', limit = '20', campaignId } = req.query as Record<string, string>;
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, parseInt(limit));
      const skip = (pageNum - 1) * limitNum;

      const where: any = {};
      if (campaignId) where.campaignId = campaignId;

      const [total, donations] = await Promise.all([
        prisma.donation.count({ where }),
        prisma.donation.findMany({
          where,
          include: {
            user: { select: { id: true, name: true, avatar: true } },
            campaign: { select: { id: true, title: true } },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limitNum,
        }),
      ]);
      return res.json({
        donations,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch donations' });
    }
  };

  // GET /api/v1/donations/:id
  getById = async (req: Request, res: Response) => {
    try {
      const donation = await prisma.donation.findUnique({
        where: { id: req.params.id },
        include: {
          user: { select: { id: true, name: true, email: true } },
          campaign: { select: { id: true, title: true } },
        },
      });
      if (!donation) return res.status(404).json({ message: 'Donation not found' });
      return res.json(donation);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch donation' });
    }
  };

  // POST /api/v1/donations
  create = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser?.id ?? null;
      const { campaignId, amount, isAnonymous, message } = req.body;

      if (!campaignId || !amount || parseFloat(amount) <= 0) {
        return res.status(400).json({ message: 'campaignId and a positive amount are required' });
      }

      const campaign = await prisma.campaign.findFirst({
        where: { id: campaignId, isActive: true },
      });
      if (!campaign) return res.status(404).json({ message: 'Campaign not found or inactive' });

      const donation = await prisma.$transaction(async tx => {
        const created = await tx.donation.create({
          data: {
            userId,
            campaignId,
            amount: parseFloat(amount),
            isAnonymous: !!isAnonymous,
            message: message ?? null,
          },
          include: { campaign: { select: { id: true, title: true } } },
        });

        // Update campaign's currentAmount
        await tx.campaign.update({
          where: { id: campaignId },
          data: { currentAmount: { increment: parseFloat(amount) } },
        });

        return created;
      });

      return res.status(201).json(donation);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to create donation' });
    }
  };

  // GET /api/v1/donations/campaign/:campaignId
  getByCampaign = async (req: Request, res: Response) => {
    try {
      const { page = '1', limit = '20' } = req.query as Record<string, string>;
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, parseInt(limit));
      const skip = (pageNum - 1) * limitNum;

      const where = { campaignId: req.params.campaignId };
      const [total, donations] = await Promise.all([
        prisma.donation.count({ where }),
        prisma.donation.findMany({
          where,
          include: { user: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limitNum,
        }),
      ]);
      return res.json({
        donations,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch donations' });
    }
  };

  // ── Campaign endpoints ──

  // GET /api/v1/donations/campaigns
  getCampaigns = async (_req: Request, res: Response) => {
    try {
      const campaigns = await prisma.campaign.findMany({
        where: { isActive: true },
        orderBy: { createdAt: 'desc' },
        include: { _count: { select: { donations: true } } },
      });
      return res.json(campaigns);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch campaigns' });
    }
  };

  // POST /api/v1/donations/campaigns  [admin]
  createCampaign = async (req: Request, res: Response) => {
    try {
      const { title, description, goalAmount, startDate, endDate } = req.body;
      if (!title || !description || !goalAmount || !startDate || !endDate) {
        return res
          .status(400)
          .json({ message: 'title, description, goalAmount, startDate, endDate are required' });
      }
      const campaign = await prisma.campaign.create({
        data: {
          title,
          description,
          goalAmount: parseFloat(goalAmount),
          startDate: new Date(startDate),
          endDate: new Date(endDate),
        },
      });
      return res.status(201).json(campaign);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to create campaign' });
    }
  };

  // PUT /api/v1/donations/campaigns/:id  [admin]
  updateCampaign = async (req: Request, res: Response) => {
    try {
      const { title, description, goalAmount, startDate, endDate, isActive } = req.body;
      const data: any = {};
      if (title !== undefined) data.title = title;
      if (description !== undefined) data.description = description;
      if (goalAmount !== undefined) data.goalAmount = parseFloat(goalAmount);
      if (startDate !== undefined) data.startDate = new Date(startDate);
      if (endDate !== undefined) data.endDate = new Date(endDate);
      if (isActive !== undefined) data.isActive = isActive;

      const campaign = await prisma.campaign.update({ where: { id: req.params.id }, data });
      return res.json(campaign);
    } catch (err: any) {
      if (err.code === 'P2025') return res.status(404).json({ message: 'Campaign not found' });
      console.error(err);
      return res.status(500).json({ message: 'Failed to update campaign' });
    }
  };
}

export const donationController = new DonationController();

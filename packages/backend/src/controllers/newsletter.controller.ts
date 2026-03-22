import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/v1/newsletter/subscribe  — public
export async function subscribe(req: Request, res: Response) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'email is required' });

    const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
    if (existing) {
      if (existing.isActive) return res.json({ message: 'Already subscribed' });
      // Re-subscribe
      await prisma.newsletterSubscriber.update({ where: { email }, data: { isActive: true } });
      return res.json({ message: 'Re-subscribed successfully' });
    }

    await prisma.newsletterSubscriber.create({ data: { email } });
    return res.status(201).json({ message: 'Subscribed successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to subscribe' });
  }
}

// POST /api/v1/newsletter/unsubscribe  — public
export async function unsubscribe(req: Request, res: Response) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'email is required' });

    await prisma.newsletterSubscriber.updateMany({ where: { email }, data: { isActive: false } });
    return res.json({ message: 'Unsubscribed successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to unsubscribe' });
  }
}

// GET /api/v1/newsletter/subscribers  [admin]
export async function listSubscribers(req: Request, res: Response) {
  try {
    const { page = '1', limit = '50', active } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(200, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (active === 'true') where.isActive = true;
    if (active === 'false') where.isActive = false;

    const [total, subscribers] = await Promise.all([
      prisma.newsletterSubscriber.count({ where }),
      prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { subscribedAt: 'desc' },
        skip,
        take: limitNum,
      }),
    ]);
    return res.json({
      subscribers,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch subscribers' });
  }
}

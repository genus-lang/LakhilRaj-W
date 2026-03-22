import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/v1/bulk-orders  — public enquiry
export async function createBulkOrder(req: Request, res: Response) {
  try {
    const { name, email, phone, organization, productId, productName, quantity, message } =
      req.body;
    if (!name || !email || !phone || !quantity) {
      return res.status(400).json({ message: 'name, email, phone, quantity are required' });
    }
    const request = await prisma.bulkOrderRequest.create({
      data: {
        name,
        email,
        phone,
        organization,
        productId,
        productName,
        quantity: parseInt(quantity),
        message,
      },
    });
    return res.status(201).json({ message: 'Bulk order enquiry submitted', id: request.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to submit bulk order' });
  }
}

// GET /api/v1/bulk-orders  [admin]
export async function listBulkOrders(req: Request, res: Response) {
  try {
    const { page = '1', limit = '20', status } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (status) where.status = status;

    const [total, requests] = await Promise.all([
      prisma.bulkOrderRequest.count({ where }),
      prisma.bulkOrderRequest.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
    ]);
    return res.json({
      requests,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch bulk orders' });
  }
}

// PATCH /api/v1/bulk-orders/:id/status  [admin]
export async function updateBulkOrderStatus(req: Request, res: Response) {
  try {
    const { status } = req.body;
    const valid = ['pending', 'contacted', 'fulfilled'];
    if (!status || !valid.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${valid.join(', ')}` });
    }
    const request = await prisma.bulkOrderRequest.update({
      where: { id: req.params.id },
      data: { status },
    });
    return res.json(request);
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Bulk order not found' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to update bulk order' });
  }
}

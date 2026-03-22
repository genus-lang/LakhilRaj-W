import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/v1/contact  — public
export async function submitContact(req: Request, res: Response) {
  try {
    const { name, email, phone, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: 'name, email, and message are required' });
    }

    const submission = await prisma.contactSubmission.create({
      data: { name, email, phone: phone ?? null, message },
    });
    return res.status(201).json({ message: 'Message sent successfully', id: submission.id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to submit contact form' });
  }
}

// GET /api/v1/contact  [admin]
export async function listContacts(req: Request, res: Response) {
  try {
    const { page = '1', limit = '20', status } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (status) where.status = status;

    const [total, submissions] = await Promise.all([
      prisma.contactSubmission.count({ where }),
      prisma.contactSubmission.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
    ]);
    return res.json({
      submissions,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch contacts' });
  }
}

// PATCH /api/v1/contact/:id/status  [admin]
export async function updateContactStatus(req: Request, res: Response) {
  try {
    const { status } = req.body;
    const valid = ['new', 'read', 'replied'];
    if (!status || !valid.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${valid.join(', ')}` });
    }
    const submission = await prisma.contactSubmission.update({
      where: { id: req.params.id },
      data: { status },
    });
    return res.json(submission);
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Contact not found' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to update contact status' });
  }
}

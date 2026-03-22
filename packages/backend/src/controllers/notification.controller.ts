import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/notifications
export async function getNotifications(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const { page = '1', limit = '20', type, unread } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where: any = { userId };
    if (type) where.type = type;
    if (unread === 'true') where.read = false;

    const [total, notifications, unreadCount] = await Promise.all([
      prisma.notification.count({ where }),
      prisma.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limitNum }),
      prisma.notification.count({ where: { userId, read: false } }),
    ]);

    return res.json({
      notifications,
      unreadCount,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch notifications' });
  }
}

// PATCH /api/v1/notifications/:id/read
export async function markAsRead(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const notification = await prisma.notification.findFirst({
      where: { id: req.params.id, userId },
    });
    if (!notification) return res.status(404).json({ message: 'Notification not found' });

    await prisma.notification.update({ where: { id: req.params.id }, data: { read: true } });
    return res.json({ message: 'Marked as read' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to mark as read' });
  }
}

// PATCH /api/v1/notifications/read-all
export async function markAllRead(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    await prisma.notification.updateMany({ where: { userId, read: false }, data: { read: true } });
    return res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to mark all as read' });
  }
}

// DELETE /api/v1/notifications/:id
export async function deleteNotification(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const notification = await prisma.notification.findFirst({
      where: { id: req.params.id, userId },
    });
    if (!notification) return res.status(404).json({ message: 'Notification not found' });

    await prisma.notification.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Notification deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete notification' });
  }
}

// Helper: create a notification (used internally by other controllers)
export async function createNotification(
  userId: string,
  type: string,
  title: string,
  message: string
) {
  try {
    return await prisma.notification.create({
      data: { userId, type, title, message },
    });
  } catch (err) {
    console.error('Failed to create notification:', err);
    return null;
  }
}

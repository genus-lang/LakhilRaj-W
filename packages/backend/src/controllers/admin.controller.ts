import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/admin/dashboard
export async function getDashboard(_req: Request, res: Response) {
  try {
    const [
      totalOrders,
      totalProducts,
      totalUsers,
      pendingBulkOrders,
      ordersByStatus,
      revenueResult,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.product.count({ where: { isActive: true } }),
      prisma.user.count(),
      prisma.bulkOrderRequest.count({ where: { status: 'pending' } }),
      prisma.order.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.order.aggregate({
        where: { status: { not: 'CANCELLED' } },
        _sum: { totalAmount: true },
      }),
      prisma.product.findMany({
        where: { isActive: true, stock: { lte: 5 } },
        select: { id: true, name: true, stock: true, category: true },
        orderBy: { stock: 'asc' },
        take: 10,
      }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { items: { take: 1 } },
      }),
    ]);

    return res.json({
      stats: {
        totalOrders,
        totalProducts,
        totalUsers,
        pendingBulkOrders,
        totalRevenue: revenueResult._sum.totalAmount ?? 0,
        ordersByStatus: Object.fromEntries(ordersByStatus.map(s => [s.status, s._count.id])),
      },
      lowStockProducts,
      recentOrders,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch dashboard' });
  }
}

// GET /api/v1/admin/inventory
export async function getInventory(req: Request, res: Response) {
  try {
    const { lowStock, category, page = '1', limit = '20' } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where: any = { isActive: true };
    if (category) where.category = category;
    if (lowStock === 'true') where.stock = { lte: 10 };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        select: {
          id: true,
          name: true,
          category: true,
          stock: true,
          price: true,
          mrp: true,
          badge: true,
          isActive: true,
        },
        orderBy: { stock: 'asc' },
        skip,
        take: limitNum,
      }),
    ]);

    return res.json({
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch inventory' });
  }
}

// PATCH /api/v1/admin/inventory/:productId/stock
export async function updateStock(req: Request, res: Response) {
  try {
    const { stock } = req.body;
    if (stock == null || parseInt(stock) < 0)
      return res.status(400).json({ message: 'stock must be >= 0' });

    const product = await prisma.product.update({
      where: { id: req.params.productId },
      data: { stock: parseInt(stock) },
      select: { id: true, name: true, stock: true },
    });
    return res.json(product);
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Product not found' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to update stock' });
  }
}

// GET /api/v1/admin/reports/revenue
export async function getRevenueReport(req: Request, res: Response) {
  try {
    const { from, to } = req.query as Record<string, string>;
    const where: any = { status: { not: 'CANCELLED' } };
    if (from) where.createdAt = { gte: new Date(from) };
    if (to) where.createdAt = { ...(where.createdAt ?? {}), lte: new Date(to) };

    const [byStatus, totalItems, topProducts] = await Promise.all([
      prisma.order.groupBy({
        by: ['status'],
        where,
        _count: { id: true },
        _sum: { totalAmount: true },
      }),
      prisma.orderItem.aggregate({ _sum: { quantity: true } }),
      prisma.orderItem.groupBy({
        by: ['productId', 'name'],
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: 'desc' } },
        take: 5,
      }),
    ]);

    return res.json({ byStatus, totalItemsSold: totalItems._sum.quantity ?? 0, topProducts });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch revenue report' });
  }
}

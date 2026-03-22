import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { generateOrderNumber } from '../utils/orderNumber';

const prisma = new PrismaClient();

// POST /api/v1/orders
export async function createOrder(req: Request, res: Response) {
  try {
    const userId = req.currentUser?.id ?? null;
    const {
      items,
      shippingAddress,
      paymentMethod = 'cod',
      notes,
      customerName,
      customerEmail,
      customerPhone,
    } = req.body;

    if (!items?.length) return res.status(400).json({ message: 'items are required' });
    if (!shippingAddress?.name || !shippingAddress?.line1 || !shippingAddress?.pincode) {
      return res
        .status(400)
        .json({ message: 'shippingAddress with name, line1, pincode is required' });
    }

    const productIds: string[] = items.map((i: any) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });
    if (products.length !== productIds.length) {
      return res.status(400).json({ message: 'One or more products are unavailable' });
    }

    let subtotal = 0;
    const orderItems = items.map((item: any) => {
      const product = products.find(p => p.id === item.productId)!;
      if (product.stock < item.quantity)
        throw { status: 400, message: `Insufficient stock for "${product.name}"` };
      subtotal += product.price * item.quantity;
      return {
        productId: product.id,
        name: product.name,
        image: product.image ?? null,
        variant: item.variant ?? null,
        quantity: item.quantity,
        price: product.price,
        mrp: product.mrp ?? null,
      };
    });

    const shippingFee = subtotal > 999 ? 0 : 79;
    const totalAmount = subtotal + shippingFee;

    let resolvedName = customerName ?? '';
    let resolvedEmail = customerEmail ?? '';
    if (userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      resolvedName = user?.name ?? resolvedName;
      resolvedEmail = user?.email ?? resolvedEmail;
    }
    if (!resolvedEmail)
      return res.status(400).json({ message: 'customerEmail is required for guest orders' });

    const order = await prisma.$transaction(async tx => {
      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId,
          customerName: resolvedName,
          customerEmail: resolvedEmail,
          customerPhone: customerPhone ?? shippingAddress.phone ?? null,
          paymentMethod,
          subtotal,
          shippingFee,
          totalAmount,
          shippingAddress,
          notes: notes ?? null,
          items: { create: orderItems },
        },
        include: { items: true },
      });
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
      if (userId) await tx.cartItem.deleteMany({ where: { userId } });
      return created;
    });

    return res.status(201).json(order);
  } catch (err: any) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    return res.status(500).json({ message: 'Failed to place order' });
  }
}

// GET /api/v1/orders
export async function listOrders(req: Request, res: Response) {
  try {
    const user = req.currentUser!;
    const { page = '1', limit = '10', status } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (user.role !== 'ADMIN') where.userId = user.id;
    if (status) where.status = status.toUpperCase();

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
    ]);

    return res.json({
      orders,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch orders' });
  }
}

// GET /api/v1/orders/track/:orderNumber  � public
export async function trackOrder(req: Request, res: Response) {
  try {
    const order = await prisma.order.findUnique({
      where: { orderNumber: req.params.orderNumber },
      include: { items: true },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    return res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      trackingNumber: order.trackingNumber,
      subtotal: order.subtotal,
      shippingFee: order.shippingFee,
      totalAmount: order.totalAmount,
      shippingAddress: order.shippingAddress,
      items: order.items.map(i => ({
        name: i.name,
        image: i.image,
        variant: i.variant,
        quantity: i.quantity,
        price: i.price,
      })),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to track order' });
  }
}

// GET /api/v1/orders/:id
export async function getOrder(req: Request, res: Response) {
  try {
    const user = req.currentUser!;
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: true },
    });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (user.role !== 'ADMIN' && order.userId !== user.id)
      return res.status(403).json({ message: 'Forbidden' });
    return res.json(order);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch order' });
  }
}

// PATCH /api/v1/orders/:id/status  [admin]
export async function updateOrderStatus(req: Request, res: Response) {
  try {
    const { status, trackingNumber } = req.body;
    const valid = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!status || !valid.includes(status.toUpperCase())) {
      return res.status(400).json({ message: `status must be one of: ${valid.join(', ')}` });
    }
    const data: any = { status: status.toUpperCase() };
    if (trackingNumber) data.trackingNumber = trackingNumber;
    const order = await prisma.order.update({ where: { id: req.params.id }, data });

    if (status.toUpperCase() === 'CANCELLED') {
      const orderItems = await prisma.orderItem.findMany({ where: { orderId: req.params.id } });
      for (const item of orderItems) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }
    return res.json(order);
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Order not found' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to update order status' });
  }
}

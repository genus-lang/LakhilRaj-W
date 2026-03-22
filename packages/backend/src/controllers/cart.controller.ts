import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/cart
export async function getCart(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
      orderBy: { createdAt: 'asc' },
    });
    const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
    const mrpTotal = items.reduce((s, i) => s + (i.product.mrp ?? i.product.price) * i.quantity, 0);
    return res.json({
      items,
      subtotal,
      mrpTotal,
      discount: mrpTotal - subtotal,
      itemCount: items.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch cart' });
  }
}

// POST /api/v1/cart
export async function addToCart(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const { productId, quantity = 1, variant } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });

    const product = await prisma.product.findFirst({ where: { id: productId, isActive: true } });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (product.stock < 1) return res.status(400).json({ message: 'Product out of stock' });

    // Upsert: if same product+variant exists increment qty, else create
    const existing = await prisma.cartItem.findFirst({
      where: { userId, productId, variant: variant ?? null },
    });
    let item;
    if (existing) {
      item = await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + parseInt(quantity) },
        include: { product: true },
      });
    } else {
      item = await prisma.cartItem.create({
        data: { userId, productId, quantity: parseInt(quantity), variant: variant ?? null },
        include: { product: true },
      });
    }
    return res.status(201).json(item);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to add to cart' });
  }
}

// PUT /api/v1/cart/:itemId
export async function updateCartItem(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const { quantity } = req.body;
    if (!quantity || parseInt(quantity) < 1)
      return res.status(400).json({ message: 'quantity must be >= 1' });

    const item = await prisma.cartItem.findFirst({ where: { id: req.params.itemId, userId } });
    if (!item) return res.status(404).json({ message: 'Cart item not found' });

    const updated = await prisma.cartItem.update({
      where: { id: req.params.itemId },
      data: { quantity: parseInt(quantity) },
      include: { product: true },
    });
    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update cart item' });
  }
}

// DELETE /api/v1/cart/:itemId
export async function removeCartItem(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const item = await prisma.cartItem.findFirst({ where: { id: req.params.itemId, userId } });
    if (!item) return res.status(404).json({ message: 'Cart item not found' });

    await prisma.cartItem.delete({ where: { id: req.params.itemId } });
    return res.json({ message: 'Removed from cart' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to remove cart item' });
  }
}

// DELETE /api/v1/cart  (clear all)
export async function clearCart(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    await prisma.cartItem.deleteMany({ where: { userId } });
    return res.json({ message: 'Cart cleared' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to clear cart' });
  }
}

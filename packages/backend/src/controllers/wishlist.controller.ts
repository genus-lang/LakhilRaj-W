import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/wishlist
export async function getWishlist(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const items = await prisma.wishlistItem.findMany({
      where: { userId },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
    });
    return res.json(items);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch wishlist' });
  }
}

// POST /api/v1/wishlist
export async function addToWishlist(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });

    const product = await prisma.product.findFirst({ where: { id: productId, isActive: true } });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const item = await prisma.wishlistItem.upsert({
      where: { userId_productId: { userId, productId } },
      create: { userId, productId },
      update: {},
      include: { product: true },
    });
    return res.status(201).json(item);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to add to wishlist' });
  }
}

// DELETE /api/v1/wishlist/:productId
export async function removeFromWishlist(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const productId = req.params.productId;

    const item = await prisma.wishlistItem.findFirst({ where: { userId, productId } });
    if (!item) return res.status(404).json({ message: 'Wishlist item not found' });

    await prisma.wishlistItem.delete({ where: { userId_productId: { userId, productId } } });
    return res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to remove from wishlist' });
  }
}

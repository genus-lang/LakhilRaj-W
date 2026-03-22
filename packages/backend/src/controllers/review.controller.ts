import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/products/:productId/reviews
export async function getReviews(req: Request, res: Response) {
  try {
    const { page = '1', limit = '10' } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where = { productId: req.params.productId };
    const [total, reviews] = await Promise.all([
      prisma.review.count({ where }),
      prisma.review.findMany({
        where,
        include: { user: { select: { id: true, name: true, avatar: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limitNum,
      }),
    ]);
    return res.json({
      reviews,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch reviews' });
  }
}

// POST /api/v1/products/:productId/reviews  [auth]
export async function createReview(req: Request, res: Response) {
  try {
    const userId = req.currentUser!.id;
    const productId = req.params.productId;
    const { rating, title, body } = req.body;

    if (!rating || parseInt(rating) < 1 || parseInt(rating) > 5) {
      return res.status(400).json({ message: 'rating must be between 1 and 5' });
    }

    const product = await prisma.product.findFirst({ where: { id: productId, isActive: true } });
    if (!product) return res.status(404).json({ message: 'Product not found' });

    // Check for existing review
    const existing = await prisma.review.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    if (existing)
      return res.status(409).json({ message: 'You have already reviewed this product' });

    const review = await prisma.review.create({
      data: { userId, productId, rating: parseInt(rating), title, body },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });

    // Update product avgRating and reviewCount
    const all = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await prisma.product.update({
      where: { id: productId },
      data: { avgRating: all._avg.rating ?? 0, reviewCount: all._count.rating },
    });

    return res.status(201).json(review);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to create review' });
  }
}

// DELETE /api/v1/reviews/:id  [auth: owner or admin]
export async function deleteReview(req: Request, res: Response) {
  try {
    const user = req.currentUser!;
    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) return res.status(404).json({ message: 'Review not found' });
    if (review.userId !== user.id && user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { productId } = review;
    await prisma.review.delete({ where: { id: req.params.id } });

    // Recalculate product rating
    const all = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await prisma.product.update({
      where: { id: productId },
      data: { avgRating: all._avg.rating ?? 0, reviewCount: all._count.rating },
    });

    return res.json({ message: 'Review deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete review' });
  }
}

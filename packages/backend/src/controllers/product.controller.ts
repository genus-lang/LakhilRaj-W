import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/products
export async function listProducts(req: Request, res: Response) {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      sortBy = 'newest',
      page = '1',
      limit = '12',
      search,
      badge,
    } = req.query as Record<string, string>;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const where: any = { isActive: true };
    if (category && category !== 'all') where.category = category;
    if (badge) where.badge = { contains: badge, mode: 'insensitive' };
    if (search) where.name = { contains: search, mode: 'insensitive' };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'priceLow') orderBy = { price: 'asc' };
    else if (sortBy === 'priceHigh') orderBy = { price: 'desc' };
    else if (sortBy === 'rating') orderBy = { avgRating: 'desc' };
    else if (sortBy === 'popular') orderBy = { reviewCount: 'desc' };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({ where, orderBy, skip, take: limitNum }),
    ]);

    return res.json({
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
        hasMore: skip + limitNum < total,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch products' });
  }
}

// GET /api/v1/products/categories
export async function getCategories(_req: Request, res: Response) {
  try {
    const cats = await prisma.product.findMany({
      where: { isActive: true },
      select: { category: true },
      distinct: ['category'],
    });
    return res.json(cats.map(c => c.category));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch categories' });
  }
}

// GET /api/v1/products/:id
export async function getProduct(req: Request, res: Response) {
  try {
    const product = await prisma.product.findFirst({
      where: { id: req.params.id, isActive: true },
      include: {
        reviews: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    return res.json(product);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch product' });
  }
}

// POST /api/v1/products  [admin]
export async function createProduct(req: Request, res: Response) {
  try {
    const { name, description, price, mrp, stock, category, image, images, badge, variants } =
      req.body;
    if (!name || price == null || !category) {
      return res.status(400).json({ message: 'name, price, and category are required' });
    }
    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        mrp: mrp ? parseFloat(mrp) : null,
        stock: parseInt(stock ?? 0),
        category,
        image,
        images,
        badge,
        variants,
      },
    });
    return res.status(201).json(product);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to create product' });
  }
}

// PUT /api/v1/products/:id  [admin]
export async function updateProduct(req: Request, res: Response) {
  try {
    const {
      name,
      description,
      price,
      mrp,
      stock,
      category,
      image,
      images,
      badge,
      variants,
      isActive,
    } = req.body;
    const data: any = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (price !== undefined) data.price = parseFloat(price);
    if (mrp !== undefined) data.mrp = mrp ? parseFloat(mrp) : null;
    if (stock !== undefined) data.stock = parseInt(stock);
    if (category !== undefined) data.category = category;
    if (image !== undefined) data.image = image;
    if (images !== undefined) data.images = images;
    if (badge !== undefined) data.badge = badge;
    if (variants !== undefined) data.variants = variants;
    if (isActive !== undefined) data.isActive = isActive;

    const product = await prisma.product.update({ where: { id: req.params.id }, data });
    return res.json(product);
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Product not found' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to update product' });
  }
}

// DELETE /api/v1/products/:id  [admin] � soft delete
export async function deleteProduct(req: Request, res: Response) {
  try {
    await prisma.product.update({ where: { id: req.params.id }, data: { isActive: false } });
    return res.json({ message: 'Product deactivated' });
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Product not found' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete product' });
  }
}

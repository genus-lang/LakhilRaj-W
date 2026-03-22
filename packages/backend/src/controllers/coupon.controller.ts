import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/v1/coupons/validate  — public (check coupon by code)
export async function validateCoupon(req: Request, res: Response) {
  try {
    const { code, orderAmount } = req.query as Record<string, string>;
    if (!code) return res.status(400).json({ message: 'code is required' });

    const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon || !coupon.isActive)
      return res.status(404).json({ message: 'Coupon not found or inactive' });

    const now = new Date();
    if (coupon.validUntil && now > coupon.validUntil) {
      return res.status(400).json({ message: 'Coupon has expired' });
    }
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({ message: 'Coupon usage limit reached' });
    }
    if (coupon.minOrderAmount && orderAmount && parseFloat(orderAmount) < coupon.minOrderAmount) {
      return res.status(400).json({ message: `Minimum order amount is ₹${coupon.minOrderAmount}` });
    }

    let discount = 0;
    if (orderAmount) {
      const amt = parseFloat(orderAmount);
      if (coupon.discountType === 'percentage') {
        discount = (amt * coupon.discountValue) / 100;
        if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
      } else {
        discount = coupon.discountValue;
      }
    }

    return res.json({
      valid: true,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscount: coupon.maxDiscount,
      calculatedDiscount: discount,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to validate coupon' });
  }
}

// GET /api/v1/coupons  [admin]
export async function listCoupons(req: Request, res: Response) {
  try {
    const { page = '1', limit = '20', active } = req.query as Record<string, string>;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, parseInt(limit));
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};
    if (active === 'true') where.isActive = true;
    if (active === 'false') where.isActive = false;

    const [total, coupons] = await Promise.all([
      prisma.coupon.count({ where }),
      prisma.coupon.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limitNum }),
    ]);
    return res.json({
      coupons,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch coupons' });
  }
}

// POST /api/v1/coupons  [admin]
export async function createCoupon(req: Request, res: Response) {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      usageLimit,
      validFrom,
      validUntil,
    } = req.body;
    if (!code || !discountValue)
      return res.status(400).json({ message: 'code and discountValue are required' });

    const coupon = await prisma.coupon.create({
      data: {
        code: code.toUpperCase(),
        description,
        discountType: discountType ?? 'percentage',
        discountValue: parseFloat(discountValue),
        minOrderAmount: minOrderAmount ? parseFloat(minOrderAmount) : null,
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
        usageLimit: usageLimit ? parseInt(usageLimit) : null,
        validFrom: validFrom ? new Date(validFrom) : new Date(),
        validUntil: validUntil ? new Date(validUntil) : null,
      },
    });
    return res.status(201).json(coupon);
  } catch (err: any) {
    if (err.code === 'P2002')
      return res.status(409).json({ message: 'Coupon code already exists' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to create coupon' });
  }
}

// PUT /api/v1/coupons/:id  [admin]
export async function updateCoupon(req: Request, res: Response) {
  try {
    const {
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscount,
      usageLimit,
      isActive,
      validFrom,
      validUntil,
    } = req.body;
    const data: any = {};
    if (description !== undefined) data.description = description;
    if (discountType !== undefined) data.discountType = discountType;
    if (discountValue !== undefined) data.discountValue = parseFloat(discountValue);
    if (minOrderAmount !== undefined)
      data.minOrderAmount = minOrderAmount ? parseFloat(minOrderAmount) : null;
    if (maxDiscount !== undefined) data.maxDiscount = maxDiscount ? parseFloat(maxDiscount) : null;
    if (usageLimit !== undefined) data.usageLimit = usageLimit ? parseInt(usageLimit) : null;
    if (isActive !== undefined) data.isActive = isActive;
    if (validFrom !== undefined) data.validFrom = new Date(validFrom);
    if (validUntil !== undefined) data.validUntil = validUntil ? new Date(validUntil) : null;

    const coupon = await prisma.coupon.update({ where: { id: req.params.id }, data });
    return res.json(coupon);
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Coupon not found' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to update coupon' });
  }
}

// DELETE /api/v1/coupons/:id  [admin]
export async function deleteCoupon(req: Request, res: Response) {
  try {
    await prisma.coupon.delete({ where: { id: req.params.id } });
    return res.json({ message: 'Coupon deleted' });
  } catch (err: any) {
    if (err.code === 'P2025') return res.status(404).json({ message: 'Coupon not found' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete coupon' });
  }
}

import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

class UserController {
  // GET /api/v1/users/profile
  getProfile = async (req: Request, res: Response) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.currentUser!.id },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          emailVerified: true,
          createdAt: true,
          addresses: { orderBy: { isDefault: 'desc' } },
          _count: { select: { orders: true, reviews: true, wishlistItems: true } },
        },
      });
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.json(user);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch profile' });
    }
  };

  // PUT /api/v1/users/profile
  updateProfile = async (req: Request, res: Response) => {
    try {
      const { name, phone, avatar, currentPassword, newPassword } = req.body;
      const data: any = {};
      if (name !== undefined) data.name = name;
      if (phone !== undefined) data.phone = phone;
      if (avatar !== undefined) data.avatar = avatar;

      // Password change
      if (newPassword) {
        if (!currentPassword)
          return res.status(400).json({ message: 'Current password is required' });
        const user = await prisma.user.findUnique({ where: { id: req.currentUser!.id } });
        if (!user?.password)
          return res
            .status(400)
            .json({ message: 'Cannot change password for social login accounts' });
        const valid = await bcrypt.compare(currentPassword, user.password);
        if (!valid) return res.status(400).json({ message: 'Current password is incorrect' });
        data.password = await bcrypt.hash(newPassword, 12);
      }

      const updated = await prisma.user.update({
        where: { id: req.currentUser!.id },
        data,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          avatar: true,
          role: true,
          emailVerified: true,
        },
      });
      return res.json(updated);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to update profile' });
    }
  };

  // GET /api/v1/users  [admin]
  getAll = async (req: Request, res: Response) => {
    try {
      const { page = '1', limit = '20', search, role } = req.query as Record<string, string>;
      const pageNum = Math.max(1, parseInt(page));
      const limitNum = Math.min(100, parseInt(limit));
      const skip = (pageNum - 1) * limitNum;

      const where: any = {};
      if (role) where.role = role.toUpperCase();
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ];
      }

      const [total, users] = await Promise.all([
        prisma.user.count({ where }),
        prisma.user.findMany({
          where,
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            avatar: true,
            createdAt: true,
            emailVerified: true,
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limitNum,
        }),
      ]);
      return res.json({
        users,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch users' });
    }
  };

  // GET /api/v1/users/:id  [admin]
  getById = async (req: Request, res: Response) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id: req.params.id },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          avatar: true,
          emailVerified: true,
          createdAt: true,
          _count: { select: { orders: true, reviews: true, donations: true } },
        },
      });
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.json(user);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch user' });
    }
  };

  // ── Address CRUD ──

  // GET /api/v1/users/addresses
  getAddresses = async (req: Request, res: Response) => {
    try {
      const addresses = await prisma.address.findMany({
        where: { userId: req.currentUser!.id },
        orderBy: { isDefault: 'desc' },
      });
      return res.json(addresses);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to fetch addresses' });
    }
  };

  // POST /api/v1/users/addresses
  createAddress = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser!.id;
      const { name, phone, line1, city, state, pincode, isDefault } = req.body;
      if (!name || !phone || !line1 || !city || !state || !pincode) {
        return res
          .status(400)
          .json({ message: 'name, phone, line1, city, state, pincode are required' });
      }

      // If setting as default, unset others
      if (isDefault) {
        await prisma.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      const address = await prisma.address.create({
        data: { userId, name, phone, line1, city, state, pincode, isDefault: !!isDefault },
      });
      return res.status(201).json(address);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to create address' });
    }
  };

  // PUT /api/v1/users/addresses/:id
  updateAddress = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser!.id;
      const existing = await prisma.address.findFirst({ where: { id: req.params.id, userId } });
      if (!existing) return res.status(404).json({ message: 'Address not found' });

      const { name, phone, line1, city, state, pincode, isDefault } = req.body;
      if (isDefault) {
        await prisma.address.updateMany({
          where: { userId, isDefault: true },
          data: { isDefault: false },
        });
      }

      const address = await prisma.address.update({
        where: { id: req.params.id },
        data: { name, phone, line1, city, state, pincode, isDefault },
      });
      return res.json(address);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to update address' });
    }
  };

  // DELETE /api/v1/users/addresses/:id
  deleteAddress = async (req: Request, res: Response) => {
    try {
      const userId = req.currentUser!.id;
      const existing = await prisma.address.findFirst({ where: { id: req.params.id, userId } });
      if (!existing) return res.status(404).json({ message: 'Address not found' });

      await prisma.address.delete({ where: { id: req.params.id } });
      return res.json({ message: 'Address deleted' });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Failed to delete address' });
    }
  };
}

export const userController = new UserController();

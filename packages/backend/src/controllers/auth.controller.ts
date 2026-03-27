import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import passport from 'passport';
import { asyncHandler } from '../utils/async-handler';
import { ApiError } from '../utils/api-error';
import { prisma } from '../lib/prisma';
import {
  signAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
} from '../utils/jwt';

import crypto from 'crypto';
import { emailQueue } from '../lib/queues';

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
  maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
};

const sanitizeUser = (user: {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  emailVerified: boolean;
}) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  emailVerified: user.emailVerified,
});

class AuthController {
  register = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password } = req.body as { name: string; email: string; password: string };

    if (!name || !email || !password)
      throw new ApiError(400, 'name, email and password are required');

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new ApiError(409, 'Email already in use');

    const hashed = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, password: hashed },
      select: { id: true, name: true, email: true, role: true, avatar: true, emailVerified: true },
    });

    const token = crypto.randomBytes(32).toString('hex');
    await prisma.verificationToken.create({
      data: {
        token,
        userId: user.id,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const verificationUrl = `${frontendUrl}/auth/verify-email?token=${token}`;

    await emailQueue.add('send-email', {
      to: user.email,
      subject: 'Verify your email for NGO Platform',
      template: 'verify-email',
      data: {
        name: user.name,
        verificationUrl,
      },
    });

    res.status(201).json({ 
      message: 'Registration successful. Please check your email to verify your account.',
      user: sanitizeUser(user) 
    });
  });

  login = asyncHandler(
    async (req: Request, res: Response, next: import('express').NextFunction) => {
      passport.authenticate('local', { session: false }, async (err: any, user: any, info: any) => {
        if (err) return next(err);
        if (!user) throw new ApiError(401, info?.message || 'Invalid credentials');

        const accessToken = signAccessToken({ userId: user.id, role: user.role });
        const refreshToken = await issueRefreshToken(user.id);

        res.cookie('refreshToken', refreshToken, COOKIE_OPTS);
        res.status(200).json({ accessToken, user: sanitizeUser(user) });
      })(req, res, next);
    }
  );

  refreshToken = asyncHandler(async (req: Request, res: Response) => {
    const token: string | undefined = req.cookies?.refreshToken ?? req.body?.refreshToken;
    if (!token) throw new ApiError(401, 'Refresh token missing');

    const result = await rotateRefreshToken(token);
    if (!result) throw new ApiError(401, 'Refresh token invalid or expired');

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } = result;

    res.cookie('refreshToken', newRefreshToken, COOKIE_OPTS);
    res.status(200).json({ accessToken: newAccessToken });
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const token: string | undefined = req.cookies?.refreshToken ?? req.body?.refreshToken;
    if (token) await revokeRefreshToken(token);

    res.clearCookie('refreshToken', {
      httpOnly: true,
      sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    res.status(200).json({ message: 'Logged out successfully' });
  });

  me = asyncHandler(async (req: Request, res: Response) => {
    const user = await prisma.user.findUnique({
      where: { id: req.currentUser!.id },
      select: { id: true, name: true, email: true, role: true, avatar: true, emailVerified: true },
    });
    if (!user) throw new ApiError(404, 'User not found');
    res.status(200).json({ user: sanitizeUser(user) });
  });

  googleCallback = asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    if (!user) throw new ApiError(401, 'Google auth failed');

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = await issueRefreshToken(user.id);

    res.cookie('refreshToken', refreshToken, COOKIE_OPTS);

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/callback?token=${accessToken}`);
  });

  verifyEmail = asyncHandler(async (req: Request, res: Response) => {
    const { token } = req.body;
    if (!token) throw new ApiError(400, 'Verification token is required');

    const verificationToken = await prisma.verificationToken.findUnique({
      where: { token },
    });

    if (!verificationToken) throw new ApiError(400, 'Invalid or expired verification token');
    
    if (verificationToken.expiresAt < new Date()) {
      await prisma.verificationToken.delete({ where: { id: verificationToken.id } });
      throw new ApiError(400, 'Verification token has expired');
    }

    await prisma.user.update({
      where: { id: verificationToken.userId },
      data: { emailVerified: true },
    });

    await prisma.verificationToken.delete({ where: { id: verificationToken.id } });

    res.status(200).json({ message: 'Email verified successfully' });
  });
}

export const authController = new AuthController();

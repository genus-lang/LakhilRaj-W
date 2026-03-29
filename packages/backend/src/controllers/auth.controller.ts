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
      if (existing) {
        if (existing.emailVerified) {
          // Prevent email enumeration by returning a generic success message
          return res.status(201).json({
            message: 'If you have registered, you will get the verification email.',
          });
        } else {
          // Resend verification email for unverified user
          const token = crypto.randomBytes(32).toString('hex');
          await prisma.verificationToken.create({
            data: {
              token,
              userId: existing.id,
              expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
            },
          });

          const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
          const verificationUrl = `${frontendUrl}/auth/verify-email?token=${token}`;

          await emailQueue.add('send-email', {
            to: existing.email,
            subject: 'Verify your email for NGO Platform',
            template: 'verify-email',
            data: { name: existing.name, verificationUrl },
          });

          return res.status(201).json({
            message: 'If you have registered, you will get the verification email.',
            user: { id: existing.id, name: existing.name, email: existing.email, role: existing.role, avatar: existing.avatar, emailVerified: existing.emailVerified },
          });
        }
      }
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

    return res.status(201).json({ 
      message: 'If you have registered, you will get the verification email.',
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

  // ========== OTP LOGIN ==========

  sendOtp = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    if (!email) throw new ApiError(400, 'Email is required');

    const user = await prisma.user.findFirst({ where: { email } });
    if (!user) {
      // Don't leak if user exists or not, but for UX on login maybe we want to say "Not found"
      throw new ApiError(404, 'User with this email not found');
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Invalidate prev code
    await prisma.otpCode.deleteMany({ where: { email } });

    await prisma.otpCode.create({
      data: {
        email,
        code: otpCode,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 mins
      }
    });

    await emailQueue.add('send-email', {
      to: email,
      subject: 'Your Login OTP',
      template: 'forgot-password', // Repurposing template or just rely on data
      data: {
        name: user.name,
        resetUrl: `Your OTP is: ${otpCode}`, // just reuse the param
      },
    });

    res.status(200).json({ message: 'OTP sent successfully' });
  });

  verifyOtp = asyncHandler(async (req: Request, res: Response) => {
    const { email, otp } = req.body;
    if (!email || !otp) throw new ApiError(400, 'Email and OTP are required');

    const otpRecord = await prisma.otpCode.findFirst({
      where: { email, code: otp }
    });

    if (!otpRecord) throw new ApiError(400, 'Invalid OTP');
    if (otpRecord.expiresAt < new Date()) {
      await prisma.otpCode.delete({ where: { id: otpRecord.id } });
      throw new ApiError(400, 'OTP expired');
    }

    const user = await prisma.user.findFirst({ where: { email } });
    if (!user) throw new ApiError(404, 'User not found');

    // delete OTP
    await prisma.otpCode.delete({ where: { id: otpRecord.id } });

    const accessToken = signAccessToken({ userId: user.id, role: user.role });
    const refreshToken = await issueRefreshToken(user.id);

    res.cookie('refreshToken', refreshToken, COOKIE_OPTS);
    res.status(200).json({ accessToken, user: sanitizeUser(user) });
  });

  // ========== FORGOT PASSWORD ==========

  forgotPassword = asyncHandler(async (req: Request, res: Response) => {
    const { email } = req.body;
    if (!email) throw new ApiError(400, 'Email is required');

    const user = await prisma.user.findFirst({ where: { email } });
    if (!user) {
      return res.status(200).json({ message: 'If account exists, email sent' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    
    // Invalidate prev
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000) // 30 mins
      }
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

    await emailQueue.add('send-email', {
      to: email,
      subject: 'Reset your password',
      template: 'forgot-password',
      data: {
        name: user.name,
        resetUrl,
      },
    });

    return res.status(200).json({ message: 'If account exists, email sent' });
  });

  resetPassword = asyncHandler(async (req: Request, res: Response) => {
    const { token, password } = req.body;
    if (!token || !password) throw new ApiError(400, 'Missing fields');

    const tokenRecord = await prisma.passwordResetToken.findUnique({
      where: { token }
    });

    if (!tokenRecord) throw new ApiError(400, 'Invalid or expired token');
    if (tokenRecord.expiresAt < new Date()) {
      await prisma.passwordResetToken.delete({ where: { id: tokenRecord.id } });
      throw new ApiError(400, 'Token expired');
    }

    const hashed = await bcrypt.hash(password, 12);

    await prisma.user.update({
      where: { id: tokenRecord.userId },
      data: { password: hashed }
    });

    await prisma.passwordResetToken.delete({ where: { id: tokenRecord.id } });

    res.status(200).json({ message: 'Password updated successfully' });
  });
}

export const authController = new AuthController();

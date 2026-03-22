import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtPayload } from '../utils/jwt';
import { ApiError } from '../utils/api-error';
import { prisma } from '../lib/prisma';

// Extend Express Request to carry the authenticated user
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      currentUser?: {
        id: string;
        role: string;
        email: string;
        name: string;
      };
    }
  }
}

export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new ApiError(401, 'Access token missing');
    }

    const token = authHeader.slice(7);
    const payload: JwtPayload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, email: true, name: true },
    });

    if (!user) throw new ApiError(401, 'User not found');

    req.currentUser = user;
    next();
  } catch (err: any) {
    if (err instanceof ApiError) return next(err);
    next(new ApiError(401, 'Invalid or expired access token'));
  }
};

/**
 * Optional auth — attaches currentUser if token is present, but doesn't reject if missing.
 * For public endpoints where logged-in users get extra benefits (e.g. userId linked to donation).
 */
export const optionalAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return next();

    const token = authHeader.slice(7);
    const payload: JwtPayload = verifyAccessToken(token);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, email: true, name: true },
    });

    if (user) req.currentUser = user;
  } catch (err) {
    // Token invalid/expired — continue as guest
    throw new Error((err as Error)?.message);
  }
  next();
};

export const requireRole =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.currentUser || !roles.includes(req.currentUser.role)) {
      return next(new ApiError(403, 'Forbidden'));
    }
    next();
  };

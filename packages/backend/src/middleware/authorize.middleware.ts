import { Request, Response, NextFunction } from 'express';
import { ApiError } from '../utils/api-error';

export const authorize = (roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.currentUser) {
      return next(new ApiError(401, 'Unauthorized'));
    }

    if (!roles.includes(req.currentUser.role)) {
      return next(new ApiError(403, 'Forbidden: Insufficient permissions'));
    }

    next();
  };
};

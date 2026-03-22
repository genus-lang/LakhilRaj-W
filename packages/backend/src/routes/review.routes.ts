import { Router } from 'express';
import { getReviews, createReview, deleteReview } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

// Review routes are mounted under /api/v1/products/:productId/reviews
// and also /api/v1/reviews/:id for deletion
router.get('/:productId/reviews', getReviews);
router.post('/:productId/reviews', authenticate, createReview);

export default router;

// Single review deletion — registered separately in index.ts
export { deleteReview };

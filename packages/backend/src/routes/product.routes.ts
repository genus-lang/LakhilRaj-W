import { Router } from 'express';
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} from '../controllers/product.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

router.get('/categories', getCategories);
router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/', authenticate, requireRole('ADMIN'), createProduct);
router.put('/:id', authenticate, requireRole('ADMIN'), updateProduct);
router.delete('/:id', authenticate, requireRole('ADMIN'), deleteProduct);

export default router;

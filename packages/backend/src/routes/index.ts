import { Router } from 'express';
import authRoutes from './auth.routes';
import productRoutes from './product.routes';
import orderRoutes from './order.routes';
import donationRoutes from './donation.routes';
import userRoutes from './user.routes';
import cartRoutes from './cart.routes';
import wishlistRoutes from './wishlist.routes';
import bulkOrderRoutes from './bulkOrder.routes';
import adminRoutes from './admin.routes';
import reviewRoutes, { deleteReview } from './review.routes';
import contactRoutes from './contact.routes';
import newsletterRoutes from './newsletter.routes';
import notificationRoutes from './notification.routes';
import couponRoutes from './coupon.routes';
import paymentRoutes from './payment.routes';
import formsRoutes from './forms.routes';
import certificateRoutes from './certificate.routes';
import { authenticate } from '../middleware/auth.middleware';

const router: import('express').Router = Router();

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/products', reviewRoutes); // GET/POST /:productId/reviews
router.use('/orders', orderRoutes);
router.use('/donations', donationRoutes);
router.use('/users', userRoutes);
router.use('/cart', cartRoutes);
router.use('/wishlist', wishlistRoutes);
router.use('/bulk-orders', bulkOrderRoutes);
router.use('/admin', adminRoutes);
router.use('/contact', contactRoutes);
router.use('/newsletter', newsletterRoutes);
router.use('/notifications', notificationRoutes);
router.use('/coupons', couponRoutes);
router.use('/payments', paymentRoutes);
router.use('/forms', formsRoutes);
router.use('/certificates', certificateRoutes);
router.delete('/reviews/:id', authenticate, deleteReview);

export default router;


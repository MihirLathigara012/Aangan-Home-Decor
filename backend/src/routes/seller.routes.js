import { Router } from 'express';
import {
  getSellerDashboard,
  updateOrderItemFulfillment,
  upsertSellerProfile,
} from '../controllers/seller.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/seller/dashboard', requireAuth, requireRole('seller', 'admin'), getSellerDashboard);
router.post('/seller/profile', requireAuth, requireRole('seller', 'admin'), upsertSellerProfile);
router.patch(
  '/seller/order-items/:id',
  requireAuth,
  requireRole('seller', 'admin'),
  updateOrderItemFulfillment
);

export default router;

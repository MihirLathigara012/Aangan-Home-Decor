import { Router } from 'express';
import {
  cancelOrder,
  createReview,
  listOrders,
  placeOrder,
} from '../controllers/order.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/orders', requireAuth, listOrders);
router.post('/orders', requireAuth, placeOrder);
router.patch('/orders/:id/cancel', requireAuth, cancelOrder);
router.post('/reviews', requireAuth, createReview);

export default router;

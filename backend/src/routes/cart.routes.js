import { Router } from 'express';
import {
  addToCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cart.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/cart', requireAuth, getCart);
router.post('/cart', requireAuth, addToCart);
router.patch('/cart/:id', requireAuth, updateCartItem);
router.delete('/cart/:id', requireAuth, removeCartItem);

export default router;

import { Router } from 'express';
import {
  addProductVariant,
  createCategory,
  createProduct,
  deleteProduct,
  getProductById,
  listCategories,
  listProducts,
  updateProduct,
  updateVariant,
} from '../controllers/catalog.controller.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/categories', optionalAuth, listCategories);
router.post('/categories', requireAuth, requireRole('admin'), createCategory);

router.get('/products', optionalAuth, listProducts);
router.get('/products/:id', optionalAuth, getProductById);
router.post('/products', requireAuth, requireRole('seller', 'admin'), createProduct);
router.patch('/products/:id', requireAuth, requireRole('seller', 'admin'), updateProduct);
router.delete('/products/:id', requireAuth, requireRole('seller', 'admin'), deleteProduct);
router.post(
  '/products/:id/variants',
  requireAuth,
  requireRole('seller', 'admin'),
  addProductVariant
);
router.patch('/variants/:variantId', requireAuth, requireRole('seller', 'admin'), updateVariant);

export default router;

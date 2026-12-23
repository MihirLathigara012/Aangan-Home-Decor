import { Router } from 'express';
import {
  getAdminOverview,
  getCollectionRecords,
  getDatabaseSummary,
  settleSellerPayout,
  updateCategoryAdmin,
  updateProductStatusAdmin,
  updateSellerApproval,
  updateUserStatus,
} from '../controllers/admin.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/database/summary', requireAuth, requireRole('admin'), getDatabaseSummary);

router.get('/admin/overview', requireAuth, requireRole('admin'), getAdminOverview);
router.get('/admin/collections/:name', requireAuth, requireRole('admin'), getCollectionRecords);
router.patch('/admin/users/:id/status', requireAuth, requireRole('admin'), updateUserStatus);
router.patch('/admin/sellers/:id/approval', requireAuth, requireRole('admin'), updateSellerApproval);
router.patch('/admin/products/:id/status', requireAuth, requireRole('admin'), updateProductStatusAdmin);
router.patch('/admin/categories/:id', requireAuth, requireRole('admin'), updateCategoryAdmin);
router.post('/admin/payouts/settle', requireAuth, requireRole('admin'), settleSellerPayout);

export default router;

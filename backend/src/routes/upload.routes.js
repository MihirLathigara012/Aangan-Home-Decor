import { Router } from 'express';
import { handleFileUpload, uploadMiddleware } from '../controllers/upload.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.post(
  '/uploads/:folder',
  requireAuth,
  uploadMiddleware.single('file'),
  handleFileUpload
);

export default router;

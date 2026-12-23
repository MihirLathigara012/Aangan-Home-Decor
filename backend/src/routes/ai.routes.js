import { Router } from 'express';
import {
  addDesignItem,
  addDesignToCart,
  createProject,
  createRoom,
  generateRoomDesign,
  listMessages,
  listProjects,
  removeDesignItem,
  sendMessage,
  updateDesignStatus,
} from '../controllers/ai.controller.js';
import { requireAuth } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/ai/projects', requireAuth, listProjects);
router.post('/ai/projects', requireAuth, createProject);
router.post('/ai/projects/:projectId/rooms', requireAuth, createRoom);
router.post('/ai/rooms/:roomId/generate', requireAuth, generateRoomDesign);

router.patch('/ai/designs/:designId', requireAuth, updateDesignStatus);
router.post('/ai/designs/:designId/items', requireAuth, addDesignItem);
router.delete('/ai/design-items/:itemId', requireAuth, removeDesignItem);
router.post('/ai/designs/:designId/add-to-cart', requireAuth, addDesignToCart);

router.get('/ai/messages', requireAuth, listMessages);
router.post('/ai/messages', requireAuth, sendMessage);

export default router;

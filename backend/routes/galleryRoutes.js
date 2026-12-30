import express from 'express';
import {
  createGalleryItem,
  deleteGalleryItem,
  getGalleryItems,
  updateGalleryItem,
} from '../controllers/galleryController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getGalleryItems);
router.post('/', requireAdminAuth, requireRole('admin', 'superadmin'), createGalleryItem);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateGalleryItem);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deleteGalleryItem);

export default router;

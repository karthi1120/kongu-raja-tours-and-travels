import express from 'express';
import {
  createReview,
  deleteReview,
  getAllReviewsAdmin,
  getApprovedReviews,
  updateReview,
} from '../controllers/reviewController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getApprovedReviews);
router.get('/all', requireAdminAuth, requireRole('admin', 'superadmin'), getAllReviewsAdmin);
router.post('/', createReview);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateReview);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deleteReview);

export default router;

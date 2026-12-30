import express from 'express';
import {
  createEnquiry,
  deleteEnquiry,
  getAllEnquiries,
  updateEnquiry,
} from '../controllers/enquiryController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', createEnquiry);
router.get('/', requireAdminAuth, requireRole('admin', 'superadmin'), getAllEnquiries);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateEnquiry);
router.patch('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateEnquiry);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deleteEnquiry);

export default router;

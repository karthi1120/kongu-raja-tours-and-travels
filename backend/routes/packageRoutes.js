import express from 'express';
import {
  createPackage,
  deletePackage,
  getPackageById,
  getPackages,
  updatePackage,
} from '../controllers/packageController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getPackages);
router.get('/:id', getPackageById);
router.post('/', requireAdminAuth, requireRole('admin', 'superadmin'), createPackage);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updatePackage);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deletePackage);

export default router;

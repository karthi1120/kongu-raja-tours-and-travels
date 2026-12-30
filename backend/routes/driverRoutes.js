import express from 'express';
import {
  createDriver,
  deleteDriver,
  getDriverById,
  getDrivers,
  updateDriver,
} from '../controllers/driverController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getDrivers);
router.get('/:id', getDriverById);
router.post('/', requireAdminAuth, requireRole('admin', 'superadmin'), createDriver);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateDriver);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deleteDriver);

export default router;

import express from 'express';
import {
  createActiveTrip,
  deleteActiveTrip,
  getActiveTripById,
  getActiveTrips,
  updateActiveTrip,
} from '../controllers/activeTripController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getActiveTrips);
router.get('/:id', getActiveTripById);
router.post('/', requireAdminAuth, requireRole('admin', 'superadmin'), createActiveTrip);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateActiveTrip);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deleteActiveTrip);

export default router;

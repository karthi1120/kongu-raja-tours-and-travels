import express from 'express';
import {
  createUpcomingTrip,
  deleteUpcomingTrip,
  getUpcomingTrips,
  updateUpcomingTrip,
} from '../controllers/upcomingTripController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getUpcomingTrips);
router.post('/', requireAdminAuth, requireRole('admin', 'superadmin'), createUpcomingTrip);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateUpcomingTrip);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deleteUpcomingTrip);

export default router;

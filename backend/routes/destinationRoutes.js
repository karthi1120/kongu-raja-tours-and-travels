import express from 'express';
import {
  createDestination,
  deleteDestination,
  getDestinationById,
  getDestinations,
  updateDestination,
} from '../controllers/destinationController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getDestinations);
router.get('/:id', getDestinationById);
router.post('/', requireAdminAuth, requireRole('admin', 'superadmin'), createDestination);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateDestination);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deleteDestination);

export default router;

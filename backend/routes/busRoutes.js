import express from 'express';
import {
  createBus,
  deleteBus,
  getAdminBuses,
  getBusById,
  getBusDocumentFile,
  getBuses,
  updateBus,
  uploadBusDocument,
} from '../controllers/busController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getBuses);
router.get('/admin/all', requireAdminAuth, requireRole('admin', 'superadmin'), getAdminBuses);
router.get('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), getBusById);
router.post('/', requireAdminAuth, requireRole('admin', 'superadmin'), createBus);
router.put('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), updateBus);
router.delete('/:id', requireAdminAuth, requireRole('admin', 'superadmin'), deleteBus);

router.post(
  '/:id/documents',
  requireAdminAuth,
  requireRole('admin', 'superadmin'),
  uploadBusDocument
);
router.get(
  '/:id/documents/:docId',
  requireAdminAuth,
  requireRole('admin', 'superadmin'),
  getBusDocumentFile
);

export default router;

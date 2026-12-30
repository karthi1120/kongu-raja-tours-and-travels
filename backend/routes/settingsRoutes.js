import express from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getSettings);
router.put('/', requireAdminAuth, requireRole('admin', 'superadmin'), updateSettings);

export default router;

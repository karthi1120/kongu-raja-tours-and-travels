import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', requireAdminAuth, requireRole('admin', 'superadmin'), getDashboardStats);

export default router;

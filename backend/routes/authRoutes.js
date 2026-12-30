import express from 'express';
import {
  getAuthConfig,
  getCurrentAdmin,
  googleLogin,
  login,
  logout,
  registerAdmin,
} from '../controllers/authController.js';
import { requireAdminAuth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/config', getAuthConfig);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/logout', logout);
router.get('/me', requireAdminAuth, getCurrentAdmin);
router.post('/register', requireAdminAuth, requireRole('superadmin'), registerAdmin);

export default router;

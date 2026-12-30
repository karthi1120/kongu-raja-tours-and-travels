import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { AdminUser } from '../models/AdminUser.js';
import { env } from '../config/env.js';
import { verifyGoogleIdToken } from '../services/googleAuthService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

function issueAdminAuthResponse(res, admin) {
  const token = jwt.sign(
    { sub: admin.id, email: admin.email, role: admin.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return res.json({
    success: true,
    token,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      avatarUrl: admin.avatarUrl || '',
      authProvider: admin.authProvider || 'local',
    },
  });
}

export const getAuthConfig = asyncHandler(async (_req, res) => {
  return res.json({
    success: true,
    googleLoginEnabled: Boolean(env.googleClientId),
    googleClientId: env.googleClientId || null,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid admin email ID.',
    });
  }

  if (!password || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 8 characters long.',
    });
  }

  const admin = await AdminUser.findOne({ email: trimmedEmail }).select('+passwordHash');
  if (!admin || !admin.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Invalid admin email ID or password.',
    });
  }

  if (!admin.passwordHash) {
    return res.status(401).json({
      success: false,
      message: 'This admin account uses Google Sign-In. Please click "Sign in with Google".',
    });
  }

  const isValid = await admin.verifyPassword(password);
  if (!isValid) {
    return res.status(401).json({
      success: false,
      message: 'Invalid admin email ID or password.',
    });
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  return issueAdminAuthResponse(res, admin);
});

export const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body || {};

  if (!env.googleClientId) {
    return res.status(503).json({
      success: false,
      message:
        'Google Sign-In is not configured on the server. Set GOOGLE_CLIENT_ID in backend/.env.',
    });
  }

  const googleUser = await verifyGoogleIdToken(credential, env.googleClientId);
  let admin = await AdminUser.findOne({ email: googleUser.email }).select('+passwordHash');

  if (admin) {
    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This admin account has been deactivated.',
      });
    }

    if (admin.googleId && admin.googleId !== googleUser.sub) {
      return res.status(403).json({
        success: false,
        message: 'This admin email is already linked to a different Google account.',
      });
    }

    admin.googleId = googleUser.sub;
    admin.authProvider = admin.passwordHash ? 'both' : 'google';
    if (googleUser.picture) {
      admin.avatarUrl = googleUser.picture;
    }
    if (!admin.name && googleUser.name) {
      admin.name = googleUser.name;
    }
    admin.lastLoginAt = new Date();
    await admin.save();
  } else if (env.googleAdminEmails.includes(googleUser.email)) {
    admin = await AdminUser.create({
      name: googleUser.name || googleUser.email.split('@')[0],
      email: googleUser.email,
      authProvider: 'google',
      googleId: googleUser.sub,
      avatarUrl: googleUser.picture || '',
      role: 'admin',
      isActive: true,
      lastLoginAt: new Date(),
    });
  } else {
    return res.status(403).json({
      success: false,
      message: `Access denied: ${googleUser.email} is not registered or allowlisted for admin access.`,
    });
  }

  return issueAdminAuthResponse(res, admin);
});

export const getCurrentAdmin = asyncHandler(async (req, res) => {
  return res.json({
    success: true,
    admin: req.admin,
  });
});

export const logout = asyncHandler(async (_req, res) => {
  return res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const registerAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, role, authProvider } = req.body || {};
  const trimmedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const provider = authProvider === 'google' ? 'google' : 'local';

  if (
    !name ||
    !trimmedEmail ||
    !EMAIL_REGEX.test(trimmedEmail) ||
    (provider === 'local' && (!password || password.length < 8))
  ) {
    return res.status(400).json({
      success: false,
      message:
        provider === 'google'
          ? 'Name and valid Google email ID are required.'
          : 'Name, valid email ID, and password (minimum 8 characters) are required.',
    });
  }

  const existing = await AdminUser.findOne({ email: trimmedEmail });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'An admin user with this email already exists.',
    });
  }

  const passwordHash =
    provider === 'local' || (password && password.length >= 8)
      ? await bcrypt.hash(password, 12)
      : undefined;

  const admin = await AdminUser.create({
    name: name.trim(),
    email: trimmedEmail,
    ...(passwordHash ? { passwordHash } : {}),
    authProvider: provider === 'google' && passwordHash ? 'both' : provider,
    role: role === 'superadmin' ? 'superadmin' : 'admin',
  });

  return res.status(201).json({
    success: true,
    data: admin.toJSON(),
  });
});

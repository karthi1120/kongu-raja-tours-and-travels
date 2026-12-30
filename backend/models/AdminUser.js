import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { applySchemaTransform } from '../utils/schemaTransform.js';

const adminUserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Admin name is required'],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/, 'Invalid email format'],
    },
    passwordHash: {
      type: String,
      required: function () {
        return this.authProvider === 'local' && !this.googleId;
      },
      select: false,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google', 'both'],
      default: 'local',
    },
    googleId: {
      type: String,
      trim: true,
      default: null,
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '',
    },
    role: {
      type: String,
      enum: ['admin', 'superadmin'],
      default: 'admin',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

adminUserSchema.methods.verifyPassword = function (plainPassword) {
  if (!this.passwordHash) {
    return Promise.resolve(false);
  }
  return bcrypt.compare(plainPassword, this.passwordHash);
};

applySchemaTransform(adminUserSchema);

export const AdminUser = mongoose.model('AdminUser', adminUserSchema);

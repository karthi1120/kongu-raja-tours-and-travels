import mongoose from 'mongoose';
import { applySchemaTransform } from '../utils/schemaTransform.js';

const websiteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    companyName: {
      type: String,
      required: true,
      trim: true,
      default: 'KONGU RAJA TOURS AND TRAVELS',
    },
    location: {
      type: String,
      required: true,
      trim: true,
      default: 'Perundurai, Tamil Nadu',
    },
    logoText: {
      type: String,
      default: 'KR',
      trim: true,
    },
    logoImageUrl: {
      type: String,
      default: '',
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    whatsappNumber: {
      type: String,
      required: true,
      trim: true,
    },
    whatsappDisplay: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    facebookUrl: {
      type: String,
      default: 'https://facebook.com',
      trim: true,
    },
    instagramUrl: {
      type: String,
      default: 'https://instagram.com',
      trim: true,
    },
    youtubeUrl: {
      type: String,
      default: 'https://youtube.com',
      trim: true,
    },
    isPlaceholderContact: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

applySchemaTransform(websiteSettingsSchema);

export const WebsiteSettings = mongoose.model('WebsiteSettings', websiteSettingsSchema);

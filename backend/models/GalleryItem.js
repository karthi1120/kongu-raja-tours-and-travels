import mongoose from 'mongoose';
import { applySchemaTransform } from '../utils/schemaTransform.js';

const galleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Gallery title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Bus Photos', 'Destination Photos', 'Customer Travel Experiences'],
      required: [true, 'Category is required'],
    },
    mediaType: {
      type: String,
      enum: ['image', 'video'],
      default: 'image',
    },
    url: {
      type: String,
      required: [true, 'Media URL is required'],
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      default: '/images/hero-banner.jpg',
      trim: true,
    },
    caption: {
      type: String,
      default: '',
      trim: true,
    },
    isSamplePreview: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

applySchemaTransform(galleryItemSchema);

export const GalleryItem = mongoose.model('GalleryItem', galleryItemSchema);

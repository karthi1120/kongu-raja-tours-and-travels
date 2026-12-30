import mongoose from 'mongoose';
import { applySchemaTransform } from '../utils/schemaTransform.js';

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      unique: true,
      trim: true,
    },
    region: {
      type: String,
      required: [true, 'Region is required'],
      trim: true,
    },
    tagline: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    bestTimeToVisit: {
      type: String,
      default: 'October to May',
      trim: true,
    },
    attractions: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      default: '/images/dest-ooty.jpg',
      trim: true,
    },
    isSamplePreview: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

applySchemaTransform(destinationSchema);

export const Destination = mongoose.model('Destination', destinationSchema);

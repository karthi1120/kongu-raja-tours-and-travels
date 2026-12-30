import mongoose from 'mongoose';
import { applySchemaTransform } from '../utils/schemaTransform.js';

const customerReviewSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    destinationVisited: {
      type: String,
      required: [true, 'Destination visited is required'],
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      minlength: 5,
    },
    date: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    approved: {
      type: Boolean,
      default: true,
    },
    isSamplePreview: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

applySchemaTransform(customerReviewSchema);

export const CustomerReview = mongoose.model('CustomerReview', customerReviewSchema);

import mongoose from 'mongoose';
import { applySchemaTransform } from '../utils/schemaTransform.js';

const contactEnquirySchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      unique: true,
      required: true,
    },
    type: {
      type: String,
      enum: ['contact', 'fixed', 'private'],
      default: 'contact',
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
    },
    email: {
      type: String,
      default: '',
      trim: true,
      lowercase: true,
    },
    subject: {
      type: String,
      default: '',
      trim: true,
    },
    message: {
      type: String,
      default: '',
      trim: true,
    },
    // Optional fields for fixed / private tour enquiries
    tourPackage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TourPackage',
      default: null,
    },
    packageId: {
      type: String,
      default: '',
    },
    packageTitle: {
      type: String,
      default: '',
    },
    travelDate: {
      type: String,
      default: '',
    },
    adults: {
      type: Number,
      default: 0,
      min: 0,
    },
    children: {
      type: Number,
      default: 0,
      min: 0,
    },
    startingLocation: {
      type: String,
      default: '',
    },
    destination: {
      type: String,
      default: '',
    },
    journeyDate: {
      type: String,
      default: '',
    },
    returnDate: {
      type: String,
      default: '',
    },
    passengerCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    busPreference: {
      type: String,
      enum: ['AC', 'Non-AC'],
      default: 'AC',
    },
    tourDuration: {
      type: String,
      default: '',
    },
    foodAndAccommodation: {
      type: String,
      default: '',
    },
    foodSelection: {
      type: String,
      enum: ['Without Food', 'Veg', 'Non-Veg'],
      default: 'Without Food',
    },
    packagePricePerPerson: {
      type: Number,
      default: 0,
      min: 0,
    },
    foodAddonPricePerPerson: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    additionalRequirements: {
      type: String,
      default: '',
    },
    additionalRequests: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Confirmed Manually', 'Closed'],
      default: 'New',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

applySchemaTransform(contactEnquirySchema);

export const ContactEnquiry = mongoose.model('ContactEnquiry', contactEnquirySchema);

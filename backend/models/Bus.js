import mongoose from 'mongoose';
import { applySchemaTransform } from '../utils/schemaTransform.js';

const documentRefFields = {
  documentId: { type: String, default: '', trim: true },
  documentName: { type: String, default: '', trim: true },
  documentUrl: { type: String, default: '', trim: true },
};

const fcSchema = new mongoose.Schema(
  {
    certificateNumber: { type: String, default: '', trim: true },
    issueDate: { type: String, default: '', trim: true },
    expiryDate: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true },
    ...documentRefFields,
  },
  { _id: false }
);

const insuranceSchema = new mongoose.Schema(
  {
    companyName: { type: String, default: '', trim: true },
    policyNumber: { type: String, default: '', trim: true },
    insuranceType: { type: String, default: '', trim: true },
    startDate: { type: String, default: '', trim: true },
    expiryDate: { type: String, default: '', trim: true },
    premiumAmount: { type: Number, default: 0, min: 0 },
    notes: { type: String, default: '', trim: true },
    ...documentRefFields,
  },
  { _id: false }
);

const permitItemSchema = new mongoose.Schema(
  {
    permitType: {
      type: String,
      enum: ['National Permit', 'State Permit', 'Tourist Permit'],
      required: true,
    },
    permitNumber: { type: String, required: true, trim: true },
    issueDate: { type: String, default: '', trim: true },
    expiryDate: { type: String, required: true, trim: true },
    notes: { type: String, default: '', trim: true },
    ...documentRefFields,
  },
  { timestamps: true }
);

const roadTaxItemSchema = new mongoose.Schema(
  {
    receiptNumber: { type: String, required: true, trim: true },
    taxAmount: { type: Number, required: true, min: 0 },
    paymentDate: { type: String, required: true, trim: true },
    nextDueDate: { type: String, required: true, trim: true },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Pending', 'Overdue'],
      default: 'Paid',
    },
    notes: { type: String, default: '', trim: true },
    ...documentRefFields,
  },
  { timestamps: true }
);

const pucSchema = new mongoose.Schema(
  {
    certificateNumber: { type: String, default: '', trim: true },
    issueDate: { type: String, default: '', trim: true },
    expiryDate: { type: String, default: '', trim: true },
    notes: { type: String, default: '', trim: true },
    ...documentRefFields,
  },
  { _id: false }
);

const serviceRecordSchema = new mongoose.Schema(
  {
    serviceType: {
      type: String,
      enum: [
        'Regular Service',
        'Oil Change',
        'Engine Service',
        'Brake Service',
        'Tyre Replacement',
        'Battery Replacement',
        'AC Service',
        'General Repair',
      ],
      required: true,
    },
    serviceDate: { type: String, required: true, trim: true },
    odometerReading: { type: Number, default: 0, min: 0 },
    serviceCenterName: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    cost: { type: Number, default: 0, min: 0 },
    nextServiceDueDate: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['Completed', 'Pending'],
      default: 'Completed',
    },
    ...documentRefFields,
  },
  { timestamps: true }
);

const tyreBatteryRecordSchema = new mongoose.Schema(
  {
    itemType: {
      type: String,
      enum: ['Tyre', 'Battery'],
      required: true,
    },
    actionDate: { type: String, required: true, trim: true },
    tyreCondition: {
      type: String,
      enum: ['Good', 'Average', 'Needs Replacement', ''],
      default: '',
    },
    brandOrSpec: { type: String, default: '', trim: true },
    warrantyExpiryDate: { type: String, default: '', trim: true },
    odometerReading: { type: Number, default: 0, min: 0 },
    cost: { type: Number, default: 0, min: 0 },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const busSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Bus name / number is required'],
      trim: true,
    },
    registrationCode: {
      type: String,
      required: [true, 'Bus registration number is required'],
      unique: true,
      trim: true,
    },
    manufacturer: {
      type: String,
      default: 'Ashok Leyland',
      trim: true,
    },
    busType: {
      type: String,
      default: 'Tourist Coach',
      trim: true,
    },
    seatingCapacity: {
      type: Number,
      default: 54,
      min: 1,
    },
    climateType: {
      type: String,
      enum: ['AC', 'Non-AC'],
      required: [true, 'Climate type (AC or Non-AC) is required'],
    },
    chassisNumber: {
      type: String,
      default: '',
      trim: true,
    },
    engineNumber: {
      type: String,
      default: '',
      trim: true,
    },
    manufacturingYear: {
      type: Number,
      default: null,
      min: 1980,
      max: 2100,
    },
    registrationDate: {
      type: String,
      default: '',
      trim: true,
    },
    facilities: {
      type: [String],
      default: [],
    },
    imageUrl: {
      type: String,
      default: '/images/bus-ac-coach.jpg',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Under Maintenance', 'In Maintenance', 'Scheduled'],
      default: 'Active',
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    fcDetails: {
      type: fcSchema,
      default: () => ({}),
    },
    insuranceDetails: {
      type: insuranceSchema,
      default: () => ({}),
    },
    permits: {
      type: [permitItemSchema],
      default: [],
    },
    roadTaxRecords: {
      type: [roadTaxItemSchema],
      default: [],
    },
    pucDetails: {
      type: pucSchema,
      default: () => ({}),
    },
    serviceHistory: {
      type: [serviceRecordSchema],
      default: [],
    },
    tyreDetails: {
      lastReplacementDate: { type: String, default: '', trim: true },
      condition: {
        type: String,
        enum: ['Good', 'Average', 'Needs Replacement', ''],
        default: '',
      },
      notes: { type: String, default: '', trim: true },
    },
    batteryDetails: {
      installationDate: { type: String, default: '', trim: true },
      warrantyExpiryDate: { type: String, default: '', trim: true },
      brandModel: { type: String, default: '', trim: true },
      notes: { type: String, default: '', trim: true },
    },
    tyreBatteryHistory: {
      type: [tyreBatteryRecordSchema],
      default: [],
    },
    isSamplePreview: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

function transformSubdocs(items) {
  if (!Array.isArray(items)) return [];
  return items.map((item) => {
    const copy = { ...item };
    if (copy._id) {
      copy.id = copy._id.toString();
      delete copy._id;
    }
    return copy;
  });
}

busSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    if (ret._id) {
      ret.id = ret._id.toString();
      delete ret._id;
    }
    ret.permits = transformSubdocs(ret.permits);
    ret.roadTaxRecords = transformSubdocs(ret.roadTaxRecords);
    ret.serviceHistory = transformSubdocs(ret.serviceHistory);
    ret.tyreBatteryHistory = transformSubdocs(ret.tyreBatteryHistory);
    return ret;
  },
});

export const Bus = mongoose.model('Bus', busSchema);

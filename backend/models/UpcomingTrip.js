import mongoose from 'mongoose';

const upcomingTripSchema = new mongoose.Schema(
  {
    tourPackage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TourPackage',
      default: null,
    },
    packageTitle: {
      type: String,
      required: [true, 'Package title is required'],
      trim: true,
    },
    destinationName: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
    },
    bus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bus',
      default: null,
    },
    busName: {
      type: String,
      required: true,
      trim: true,
    },
    busType: {
      type: String,
      enum: ['AC', 'Non-AC'],
      required: true,
    },
    departureDate: {
      type: String,
      required: true,
      trim: true,
    },
    returnDate: {
      type: String,
      required: true,
      trim: true,
    },
    pickupLocation: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Open for Enquiry', 'Completed'],
      default: 'Open for Enquiry',
    },
    isSamplePreview: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

upcomingTripSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    if (ret._id) {
      ret.id = ret._id.toString();
      delete ret._id;
    }
    if (ret.tourPackage && typeof ret.tourPackage === 'object' && ret.tourPackage._id) {
      ret.packageId = ret.tourPackage._id.toString();
    } else if (ret.tourPackage) {
      ret.packageId = ret.tourPackage.toString();
    } else {
      ret.packageId = '';
    }
    if (ret.bus && typeof ret.bus === 'object' && ret.bus._id) {
      ret.busId = ret.bus._id.toString();
    } else if (ret.bus) {
      ret.busId = ret.bus.toString();
    } else {
      ret.busId = '';
    }
    return ret;
  },
});

export const UpcomingTrip = mongoose.model('UpcomingTrip', upcomingTripSchema);

import mongoose from 'mongoose';

const activeTripSchema = new mongoose.Schema(
  {
    tourPackage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TourPackage',
      default: null,
    },
    packageTitle: {
      type: String,
      required: [true, 'Package / trip title is required'],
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
      required: [true, 'Assigned bus is required'],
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
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Driver',
      default: null,
    },
    driverName: {
      type: String,
      default: '',
      trim: true,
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
    departureTime: {
      type: String,
      default: '06:00 AM',
      trim: true,
    },
    pickupLocation: {
      type: String,
      required: true,
      trim: true,
    },
    routeDetails: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'Open for Enquiry', 'In Progress', 'Completed'],
      default: 'Open for Enquiry',
    },
    isSamplePreview: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

activeTripSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    if (ret._id) {
      ret.id = ret._id.toString();
      delete ret._id;
    }
    if (ret.tourPackage && typeof ret.tourPackage === 'object' && ret.tourPackage._id) {
      ret.packageId = ret.tourPackage._id.toString();
      ret.packageTitle = ret.tourPackage.title || ret.packageTitle;
    } else if (ret.tourPackage) {
      ret.packageId = ret.tourPackage.toString();
    } else {
      ret.packageId = '';
    }
    if (ret.bus && typeof ret.bus === 'object' && ret.bus._id) {
      ret.busId = ret.bus._id.toString();
      ret.busName = ret.bus.name || ret.busName;
      ret.busType = ret.bus.climateType || ret.busType;
    } else if (ret.bus) {
      ret.busId = ret.bus.toString();
    }
    if (ret.driver && typeof ret.driver === 'object' && ret.driver._id) {
      ret.driverId = ret.driver._id.toString();
      ret.driverName = ret.driver.name || ret.driverName;
    } else if (ret.driver) {
      ret.driverId = ret.driver.toString();
    } else {
      ret.driverId = '';
    }
    return ret;
  },
});

export const ActiveTrip = mongoose.model('ActiveTrip', activeTripSchema);

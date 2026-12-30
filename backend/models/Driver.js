import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Driver name is required'],
      trim: true,
    },
    role: {
      type: String,
      default: 'Tourist Coach Driver',
      trim: true,
    },
    licenseType: {
      type: String,
      default: 'Heavy Passenger Vehicle (HPV) Badge',
      trim: true,
    },
    assignedBus: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bus',
      default: null,
    },
    assignedBusName: {
      type: String,
      default: '',
      trim: true,
    },
    routeSpecialty: {
      type: String,
      default: '',
      trim: true,
    },
    languages: {
      type: String,
      default: 'Tamil, English',
      trim: true,
    },
    status: {
      type: String,
      enum: ['Available', 'On Trip', 'Off Duty'],
      default: 'Available',
    },
    isSamplePreview: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

driverSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    if (ret._id) {
      ret.id = ret._id.toString();
      delete ret._id;
    }
    if (ret.assignedBus && typeof ret.assignedBus === 'object' && ret.assignedBus._id) {
      ret.assignedBusId = ret.assignedBus._id.toString();
      ret.assignedBusName = ret.assignedBus.name || ret.assignedBusName;
    } else if (ret.assignedBus) {
      ret.assignedBusId = ret.assignedBus.toString();
    } else {
      ret.assignedBusId = '';
    }
    return ret;
  },
});

export const Driver = mongoose.model('Driver', driverSchema);

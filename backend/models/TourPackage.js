import mongoose from 'mongoose';

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true, min: 1 },
    title: { type: String, required: true, trim: true },
    activities: { type: [String], default: [] },
  },
  { _id: false }
);

const tourPackageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Package title is required'],
      trim: true,
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: [true, 'Associated destination is required'],
    },
    destinationName: {
      type: String,
      required: true,
      trim: true,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 1,
    },
    durationLabel: {
      type: String,
      required: true,
      trim: true,
    },
    samplePricePerPerson: {
      type: Number,
      default: null,
      min: 0,
    },
    priceNote: {
      type: String,
      default: 'Sample preview estimate — Request quote via enquiry',
      trim: true,
    },
    busType: {
      type: String,
      enum: ['AC', 'Non-AC'],
      default: 'AC',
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
    imageUrl: {
      type: String,
      default: '/images/dest-ooty.jpg',
      trim: true,
    },
    highlights: {
      type: [String],
      default: [],
    },
    itinerary: {
      type: [itineraryDaySchema],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    foodAvailable: {
      type: Boolean,
      default: false,
    },
    foodType: {
      type: String,
      enum: ['Veg', 'Non-Veg', 'Both'],
      default: 'Both',
    },
    vegFoodPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    nonVegFoodPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    vegFoodDetails: {
      type: String,
      default: '',
      trim: true,
    },
    nonVegFoodDetails: {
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

tourPackageSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    if (ret._id) {
      ret.id = ret._id.toString();
      delete ret._id;
    }
    if (ret.destination && typeof ret.destination === 'object' && ret.destination._id) {
      ret.destinationId = ret.destination._id.toString();
      ret.destinationName = ret.destination.name || ret.destinationName;
    } else if (ret.destination) {
      ret.destinationId = ret.destination.toString();
    }
    return ret;
  },
});

export const TourPackage = mongoose.model('TourPackage', tourPackageSchema);

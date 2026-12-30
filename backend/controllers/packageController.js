import { TourPackage } from '../models/TourPackage.js';
import { Destination } from '../models/Destination.js';
import { extractObjectId, stripImmutableFields } from '../utils/objectIdHelper.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function resolveDestinationPayload(body, existingPackage = null) {
  const clean = stripImmutableFields(body);
  const destRef = extractObjectId(clean.destinationId) || extractObjectId(clean.destination);
  let destinationDoc = null;

  if (destRef) {
    destinationDoc = await Destination.findById(destRef).catch(() => null);
  }
  if (!destinationDoc && clean.destinationName) {
    destinationDoc = await Destination.findOne({ name: clean.destinationName });
  }
  if (!destinationDoc && existingPackage?.destination) {
    destinationDoc = await Destination.findById(existingPackage.destination).catch(() => null);
  }

  if (!destinationDoc) {
    const err = new Error('Valid destination reference is required.');
    err.statusCode = 400;
    throw err;
  }

  const foodAvailable =
    clean.foodAvailable !== undefined
      ? Boolean(clean.foodAvailable)
      : Boolean(existingPackage?.foodAvailable);
  const foodType = ['Veg', 'Non-Veg', 'Both'].includes(clean.foodType)
    ? clean.foodType
    : existingPackage?.foodType || 'Both';

  delete clean.destinationId;

  return {
    ...clean,
    destination: destinationDoc._id,
    destinationName: destinationDoc.name,
    foodAvailable,
    foodType,
    vegFoodPrice:
      clean.vegFoodPrice !== undefined
        ? Math.max(0, Number(clean.vegFoodPrice) || 0)
        : Math.max(0, Number(existingPackage?.vegFoodPrice) || 0),
    nonVegFoodPrice:
      clean.nonVegFoodPrice !== undefined
        ? Math.max(0, Number(clean.nonVegFoodPrice) || 0)
        : Math.max(0, Number(existingPackage?.nonVegFoodPrice) || 0),
    vegFoodDetails:
      typeof clean.vegFoodDetails === 'string'
        ? clean.vegFoodDetails.trim()
        : existingPackage?.vegFoodDetails || '',
    nonVegFoodDetails:
      typeof clean.nonVegFoodDetails === 'string'
        ? clean.nonVegFoodDetails.trim()
        : existingPackage?.nonVegFoodDetails || '',
  };
}

export const getPackages = asyncHandler(async (_req, res) => {
  const packages = await TourPackage.find()
    .populate('destination', 'name region')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: packages });
});

export const getPackageById = asyncHandler(async (req, res) => {
  const pkg = await TourPackage.findById(req.params.id).populate('destination', 'name region');
  if (!pkg) {
    return res.status(404).json({ success: false, message: 'Tour package not found.' });
  }
  return res.json({ success: true, data: pkg });
});

export const createPackage = asyncHandler(async (req, res) => {
  const payload = await resolveDestinationPayload(req.body);
  const pkg = await TourPackage.create(payload);
  const populated = await pkg.populate('destination', 'name region');
  res.status(201).json({ success: true, data: populated });
});

export const updatePackage = asyncHandler(async (req, res) => {
  const existingPkg = await TourPackage.findById(req.params.id);
  if (!existingPkg) {
    return res.status(404).json({ success: false, message: 'Tour package not found.' });
  }
  const payload = await resolveDestinationPayload(req.body, existingPkg);
  const pkg = await TourPackage.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  }).populate('destination', 'name region');

  return res.json({ success: true, data: pkg });
});

export const deletePackage = asyncHandler(async (req, res) => {
  const pkg = await TourPackage.findByIdAndDelete(req.params.id);
  if (!pkg) {
    return res.status(404).json({ success: false, message: 'Tour package not found.' });
  }
  return res.json({ success: true, message: 'Tour package deleted successfully.' });
});

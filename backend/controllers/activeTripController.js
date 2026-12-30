import { ActiveTrip } from '../models/ActiveTrip.js';
import { Bus } from '../models/Bus.js';
import { Driver } from '../models/Driver.js';
import { TourPackage } from '../models/TourPackage.js';
import { extractObjectId, stripImmutableFields } from '../utils/objectIdHelper.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function resolveTripPayload(body) {
  const clean = stripImmutableFields(body);
  const busRef = extractObjectId(clean.busId) || extractObjectId(clean.bus);
  const pkgRef = extractObjectId(clean.packageId) || extractObjectId(clean.tourPackage);
  const drvRef =
    clean.driverId !== undefined
      ? extractObjectId(clean.driverId)
      : extractObjectId(clean.driver);

  const busDoc = busRef ? await Bus.findById(busRef).catch(() => null) : null;
  if (!busDoc) {
    const err = new Error('Valid bus reference is required for active trip.');
    err.statusCode = 400;
    throw err;
  }

  const pkgDoc = pkgRef ? await TourPackage.findById(pkgRef).catch(() => null) : null;
  const drvDoc = drvRef ? await Driver.findById(drvRef).catch(() => null) : null;

  delete clean.busId;
  delete clean.packageId;
  delete clean.driverId;

  return {
    ...clean,
    tourPackage: pkgDoc ? pkgDoc._id : null,
    packageTitle: pkgDoc ? pkgDoc.title : clean.packageTitle,
    destinationName: pkgDoc ? pkgDoc.destinationName : clean.destinationName,
    bus: busDoc._id,
    busName: busDoc.name,
    busType: busDoc.climateType,
    driver: drvDoc ? drvDoc._id : null,
    driverName: drvDoc ? drvDoc.name : clean.driverName || '',
  };
}

export const getActiveTrips = asyncHandler(async (_req, res) => {
  const trips = await ActiveTrip.find()
    .populate('tourPackage', 'title destinationName')
    .populate('bus', 'name climateType registrationCode')
    .populate('driver', 'name role status')
    .sort({ departureDate: 1 });
  res.json({ success: true, data: trips });
});

export const getActiveTripById = asyncHandler(async (req, res) => {
  const trip = await ActiveTrip.findById(req.params.id)
    .populate('tourPackage', 'title destinationName')
    .populate('bus', 'name climateType registrationCode')
    .populate('driver', 'name role status');
  if (!trip) {
    return res.status(404).json({ success: false, message: 'Active trip not found.' });
  }
  return res.json({ success: true, data: trip });
});

export const createActiveTrip = asyncHandler(async (req, res) => {
  const payload = await resolveTripPayload(req.body);
  const trip = await ActiveTrip.create(payload);
  const populated = await ActiveTrip.findById(trip._id)
    .populate('tourPackage', 'title destinationName')
    .populate('bus', 'name climateType registrationCode')
    .populate('driver', 'name role status');
  res.status(201).json({ success: true, data: populated });
});

export const updateActiveTrip = asyncHandler(async (req, res) => {
  const existing = await ActiveTrip.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Active trip not found.' });
  }

  const merged = {
    ...existing.toObject(),
    ...req.body,
    bus: req.body.bus || req.body.busId || existing.bus,
    tourPackage: req.body.tourPackage || req.body.packageId || existing.tourPackage,
    driver:
      req.body.driver !== undefined
        ? req.body.driver
        : req.body.driverId !== undefined
        ? req.body.driverId
        : existing.driver,
  };

  const payload = await resolveTripPayload(merged);
  const updated = await ActiveTrip.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  })
    .populate('tourPackage', 'title destinationName')
    .populate('bus', 'name climateType registrationCode')
    .populate('driver', 'name role status');

  return res.json({ success: true, data: updated });
});

export const deleteActiveTrip = asyncHandler(async (req, res) => {
  const trip = await ActiveTrip.findByIdAndDelete(req.params.id);
  if (!trip) {
    return res.status(404).json({ success: false, message: 'Active trip not found.' });
  }
  return res.json({ success: true, message: 'Active trip deleted successfully.' });
});

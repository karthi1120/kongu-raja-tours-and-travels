import { UpcomingTrip } from '../models/UpcomingTrip.js';
import { Bus } from '../models/Bus.js';
import { TourPackage } from '../models/TourPackage.js';
import { extractObjectId, stripImmutableFields } from '../utils/objectIdHelper.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function resolveUpcomingPayload(body) {
  const clean = stripImmutableFields(body);
  const busRef = extractObjectId(clean.busId) || extractObjectId(clean.bus);
  const pkgRef = extractObjectId(clean.packageId) || extractObjectId(clean.tourPackage);

  const busDoc = busRef ? await Bus.findById(busRef).catch(() => null) : null;
  const pkgDoc = pkgRef ? await TourPackage.findById(pkgRef).catch(() => null) : null;

  delete clean.busId;
  delete clean.packageId;

  return {
    ...clean,
    tourPackage: pkgDoc ? pkgDoc._id : null,
    packageTitle: pkgDoc ? pkgDoc.title : clean.packageTitle,
    destinationName: pkgDoc ? pkgDoc.destinationName : clean.destinationName,
    bus: busDoc ? busDoc._id : null,
    busName: busDoc ? busDoc.name : clean.busName || 'Ashok Leyland Tourist Coach',
    busType: busDoc ? busDoc.climateType : clean.busType || 'AC',
  };
}

export const getUpcomingTrips = asyncHandler(async (_req, res) => {
  const trips = await UpcomingTrip.find()
    .populate('tourPackage', 'title destinationName')
    .populate('bus', 'name climateType')
    .sort({ departureDate: 1 });
  res.json({ success: true, data: trips });
});

export const createUpcomingTrip = asyncHandler(async (req, res) => {
  const payload = await resolveUpcomingPayload(req.body);
  const trip = await UpcomingTrip.create(payload);
  const populated = await UpcomingTrip.findById(trip._id)
    .populate('tourPackage', 'title destinationName')
    .populate('bus', 'name climateType');
  res.status(201).json({ success: true, data: populated });
});

export const updateUpcomingTrip = asyncHandler(async (req, res) => {
  const existing = await UpcomingTrip.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ success: false, message: 'Upcoming trip not found.' });
  }
  const payload = await resolveUpcomingPayload({ ...existing.toObject(), ...req.body });
  const updated = await UpcomingTrip.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  })
    .populate('tourPackage', 'title destinationName')
    .populate('bus', 'name climateType');
  return res.json({ success: true, data: updated });
});

export const deleteUpcomingTrip = asyncHandler(async (req, res) => {
  const trip = await UpcomingTrip.findByIdAndDelete(req.params.id);
  if (!trip) {
    return res.status(404).json({ success: false, message: 'Upcoming trip not found.' });
  }
  return res.json({ success: true, message: 'Upcoming trip deleted successfully.' });
});

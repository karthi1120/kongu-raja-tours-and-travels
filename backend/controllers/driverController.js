import { Driver } from '../models/Driver.js';
import { Bus } from '../models/Bus.js';
import { extractObjectId, stripImmutableFields } from '../utils/objectIdHelper.js';
import { asyncHandler } from '../utils/asyncHandler.js';

async function resolveDriverPayload(body) {
  const clean = stripImmutableFields(body);
  const busRef = extractObjectId(clean.assignedBusId) || extractObjectId(clean.assignedBus);
  let busDoc = null;
  if (busRef) {
    busDoc = await Bus.findById(busRef).catch(() => null);
  }
  delete clean.assignedBusId;
  return {
    ...clean,
    assignedBus: busDoc ? busDoc._id : null,
    assignedBusName: busDoc ? busDoc.name : clean.assignedBusName || '',
  };
}

export const getDrivers = asyncHandler(async (_req, res) => {
  const drivers = await Driver.find()
    .populate('assignedBus', 'name climateType registrationCode')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: drivers });
});

export const getDriverById = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id).populate(
    'assignedBus',
    'name climateType registrationCode'
  );
  if (!driver) {
    return res.status(404).json({ success: false, message: 'Driver not found.' });
  }
  return res.json({ success: true, data: driver });
});

export const createDriver = asyncHandler(async (req, res) => {
  const payload = await resolveDriverPayload(req.body);
  const driver = await Driver.create(payload);
  const populated = await driver.populate('assignedBus', 'name climateType registrationCode');
  res.status(201).json({ success: true, data: populated });
});

export const updateDriver = asyncHandler(async (req, res) => {
  const payload = await resolveDriverPayload(req.body);
  const driver = await Driver.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  }).populate('assignedBus', 'name climateType registrationCode');

  if (!driver) {
    return res.status(404).json({ success: false, message: 'Driver not found.' });
  }
  return res.json({ success: true, data: driver });
});

export const deleteDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findByIdAndDelete(req.params.id);
  if (!driver) {
    return res.status(404).json({ success: false, message: 'Driver not found.' });
  }
  return res.json({ success: true, message: 'Driver deleted successfully.' });
});

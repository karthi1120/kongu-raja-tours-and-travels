import { Destination } from '../models/Destination.js';
import { stripImmutableFields } from '../utils/objectIdHelper.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDestinations = asyncHandler(async (_req, res) => {
  const destinations = await Destination.find().sort({ createdAt: 1 });
  res.json({ success: true, data: destinations });
});

export const getDestinationById = asyncHandler(async (req, res) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) {
    return res.status(404).json({ success: false, message: 'Destination not found.' });
  }
  return res.json({ success: true, data: destination });
});

export const createDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.create(stripImmutableFields(req.body));
  res.status(201).json({ success: true, data: destination });
});

export const updateDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findByIdAndUpdate(
    req.params.id,
    stripImmutableFields(req.body),
    {
      new: true,
      runValidators: true,
    }
  );
  if (!destination) {
    return res.status(404).json({ success: false, message: 'Destination not found.' });
  }
  return res.json({ success: true, data: destination });
});

export const deleteDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findByIdAndDelete(req.params.id);
  if (!destination) {
    return res.status(404).json({ success: false, message: 'Destination not found.' });
  }
  return res.json({ success: true, message: 'Destination deleted successfully.' });
});

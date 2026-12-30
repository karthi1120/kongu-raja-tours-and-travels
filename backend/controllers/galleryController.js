import { GalleryItem } from '../models/GalleryItem.js';
import { stripImmutableFields } from '../utils/objectIdHelper.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getGalleryItems = asyncHandler(async (_req, res) => {
  const items = await GalleryItem.find().sort({ createdAt: -1 });
  res.json({ success: true, data: items });
});

export const createGalleryItem = asyncHandler(async (req, res) => {
  const item = await GalleryItem.create(stripImmutableFields(req.body));
  res.status(201).json({ success: true, data: item });
});

export const updateGalleryItem = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findByIdAndUpdate(
    req.params.id,
    stripImmutableFields(req.body),
    {
      new: true,
      runValidators: true,
    }
  );
  if (!item) {
    return res.status(404).json({ success: false, message: 'Gallery item not found.' });
  }
  return res.json({ success: true, data: item });
});

export const deleteGalleryItem = asyncHandler(async (req, res) => {
  const item = await GalleryItem.findByIdAndDelete(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Gallery item not found.' });
  }
  return res.json({ success: true, message: 'Gallery item deleted successfully.' });
});

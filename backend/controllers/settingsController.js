import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { SEED_SETTINGS } from '../utils/seedData.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getSettings = asyncHandler(async (_req, res) => {
  let settings = await WebsiteSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await WebsiteSettings.create(SEED_SETTINGS);
  }
  res.json({ success: true, data: settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    key: 'default',
  };
  delete payload.id;
  delete payload._id;

  const settings = await WebsiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: payload },
    { new: true, upsert: true, runValidators: true }
  );

  res.json({ success: true, data: settings });
});

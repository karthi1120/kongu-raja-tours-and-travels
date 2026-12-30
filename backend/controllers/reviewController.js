import { CustomerReview } from '../models/CustomerReview.js';
import { stripImmutableFields } from '../utils/objectIdHelper.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getApprovedReviews = asyncHandler(async (_req, res) => {
  const reviews = await CustomerReview.find({ approved: true }).sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

export const getAllReviewsAdmin = asyncHandler(async (_req, res) => {
  const reviews = await CustomerReview.find().sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

export const createReview = asyncHandler(async (req, res) => {
  const { customerName, location, destinationVisited, rating, comment, date, approved } =
    req.body || {};

  if (!customerName || !location || !destinationVisited || !comment || comment.trim().length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, location, destination visited, and a review (min 10 chars).',
    });
  }

  const review = await CustomerReview.create({
    customerName: customerName.trim(),
    location: location.trim(),
    destinationVisited: destinationVisited.trim(),
    rating: Number(rating) || 5,
    comment: comment.trim(),
    date: date || new Date().toISOString().slice(0, 10),
    approved: typeof approved === 'boolean' ? approved : true,
    isSamplePreview: false,
  });

  return res.status(201).json({ success: true, data: review });
});

export const updateReview = asyncHandler(async (req, res) => {
  const review = await CustomerReview.findByIdAndUpdate(
    req.params.id,
    stripImmutableFields(req.body),
    {
      new: true,
      runValidators: true,
    }
  );
  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }
  return res.json({ success: true, data: review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await CustomerReview.findByIdAndDelete(req.params.id);
  if (!review) {
    return res.status(404).json({ success: false, message: 'Review not found.' });
  }
  return res.json({ success: true, message: 'Review deleted successfully.' });
});

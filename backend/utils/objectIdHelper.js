import mongoose from 'mongoose';

/**
 * Extracts a valid 24-hex ObjectId string from a raw ID, ObjectId, or populated DTO object.
 */
export function extractObjectId(value) {
  if (!value) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return mongoose.Types.ObjectId.isValid(trimmed) ? trimmed : null;
  }
  if (value instanceof mongoose.Types.ObjectId) {
    return value.toString();
  }
  if (typeof value === 'object') {
    const nested = value._id ?? value.id;
    if (nested) return extractObjectId(nested);
  }
  return null;
}

/**
 * Removes immutable Mongoose meta fields from update/create payloads.
 */
export function stripImmutableFields(body) {
  if (!body || typeof body !== 'object') return {};
  const copy = { ...body };
  delete copy._id;
  delete copy.id;
  delete copy.__v;
  delete copy.createdAt;
  delete copy.updatedAt;
  return copy;
}

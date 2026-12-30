import mongoose from 'mongoose';
import { Bus } from '../models/Bus.js';
import { BusDocument } from '../models/BusDocument.js';
import { computeBusFleetSummary } from '../utils/busCompliance.js';
import { stripImmutableFields } from '../utils/objectIdHelper.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

function toPublicBusDto(busDoc) {
  const b = busDoc.toJSON ? busDoc.toJSON() : busDoc;
  return {
    id: b.id,
    name: b.name,
    registrationCode: b.registrationCode,
    manufacturer: b.manufacturer,
    busType: b.busType,
    seatingCapacity: b.seatingCapacity,
    climateType: b.climateType,
    facilities: b.facilities,
    imageUrl: b.imageUrl,
    status: b.status,
    description: b.description,
    isSamplePreview: b.isSamplePreview,
  };
}

function parseUploadedDataUrl(dataUrl, fallbackMime) {
  if (!dataUrl || typeof dataUrl !== 'string') {
    const err = new Error('Document file data is required.');
    err.statusCode = 400;
    throw err;
  }

  let mimeType = fallbackMime || '';
  let base64Payload = dataUrl.trim();

  const match = /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/.exec(base64Payload);
  if (match) {
    mimeType = match[1].toLowerCase();
    base64Payload = match[2];
  }

  if (mimeType === 'image/jpg') {
    mimeType = 'image/jpeg';
  }

  if (!ALLOWED_DOC_MIMES.has(mimeType)) {
    const err = new Error('Only PDF, JPG, PNG, or WEBP certificate/bill files are supported.');
    err.statusCode = 400;
    throw err;
  }

  const buffer = Buffer.from(base64Payload, 'base64');
  if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
    const err = new Error('Document size must be between 1 byte and 5 MB.');
    err.statusCode = 400;
    throw err;
  }

  return { mimeType, base64Payload, sizeBytes: buffer.length };
}

export const getBuses = asyncHandler(async (_req, res) => {
  const buses = await Bus.find().sort({ createdAt: -1 });
  res.json({ success: true, data: buses.map(toPublicBusDto) });
});

export const getAdminBuses = asyncHandler(async (_req, res) => {
  const buses = await Bus.find().sort({ createdAt: -1 });
  const summary = computeBusFleetSummary(buses);
  res.json({ success: true, data: buses, summary });
});

export const getBusById = asyncHandler(async (req, res) => {
  const bus = await Bus.findById(req.params.id);
  if (!bus) {
    return res.status(404).json({ success: false, message: 'Bus not found.' });
  }
  return res.json({ success: true, data: bus });
});

function normalizeSubdocArray(items) {
  if (!Array.isArray(items)) return undefined;
  return items.map((item) => {
    if (!item || typeof item !== 'object') return item;
    const copy = { ...item };
    const candidateId = copy._id || copy.id;
    if (typeof candidateId === 'string' && mongoose.Types.ObjectId.isValid(candidateId)) {
      copy._id = candidateId;
    } else {
      delete copy._id;
    }
    delete copy.id;
    return copy;
  });
}

function sanitizeBusPayload(body) {
  const clean = stripImmutableFields(body);
  for (const key of ['permits', 'roadTaxRecords', 'serviceHistory', 'tyreBatteryHistory']) {
    if (clean[key] !== undefined) {
      clean[key] = normalizeSubdocArray(clean[key]);
    }
  }
  return clean;
}

export const createBus = asyncHandler(async (req, res) => {
  const bus = await Bus.create(sanitizeBusPayload(req.body));
  res.status(201).json({ success: true, data: bus });
});

export const updateBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findByIdAndUpdate(req.params.id, sanitizeBusPayload(req.body), {
    new: true,
    runValidators: true,
  });
  if (!bus) {
    return res.status(404).json({ success: false, message: 'Bus not found.' });
  }
  return res.json({ success: true, data: bus });
});

export const deleteBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findByIdAndDelete(req.params.id);
  if (!bus) {
    return res.status(404).json({ success: false, message: 'Bus not found.' });
  }
  await BusDocument.deleteMany({ bus: req.params.id });
  return res.json({ success: true, message: 'Bus and linked documents deleted successfully.' });
});

export const uploadBusDocument = asyncHandler(async (req, res) => {
  const bus = await Bus.findById(req.params.id);
  if (!bus) {
    return res.status(404).json({ success: false, message: 'Bus not found.' });
  }

  const { fileName, mimeType, dataUrl, category } = req.body || {};
  const cleanName = typeof fileName === 'string' && fileName.trim() ? fileName.trim() : 'document';
  const parsed = parseUploadedDataUrl(dataUrl, mimeType);

  const safeCategory = ['fc', 'insurance', 'permit', 'roadTax', 'puc', 'service', 'other'].includes(
    category
  )
    ? category
    : 'other';

  const doc = await BusDocument.create({
    bus: bus._id,
    category: safeCategory,
    fileName: cleanName.slice(0, 200),
    mimeType: parsed.mimeType,
    sizeBytes: parsed.sizeBytes,
    dataBase64: parsed.base64Payload,
    uploadedBy: req.admin?.id || null,
  });

  return res.status(201).json({
    success: true,
    data: {
      documentId: doc._id.toString(),
      documentName: doc.fileName,
      documentUrl: `/api/buses/${bus.id}/documents/${doc._id.toString()}`,
      mimeType: doc.mimeType,
      sizeBytes: doc.sizeBytes,
    },
  });
});

export const getBusDocumentFile = asyncHandler(async (req, res) => {
  const doc = await BusDocument.findOne({
    _id: req.params.docId,
    bus: req.params.id,
  });

  if (!doc) {
    return res.status(404).json({ success: false, message: 'Document not found.' });
  }

  const buffer = Buffer.from(doc.dataBase64, 'base64');
  const safeDownloadName = doc.fileName.replace(/["\r\n]/g, '');

  res.setHeader('Content-Type', doc.mimeType);
  res.setHeader('Content-Length', buffer.length);
  res.setHeader('Content-Disposition', `inline; filename="${safeDownloadName}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  return res.send(buffer);
});

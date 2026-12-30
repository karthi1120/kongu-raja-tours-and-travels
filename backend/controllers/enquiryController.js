import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { TourPackage } from '../models/TourPackage.js';
import { sendEnquiryNotification } from '../services/emailService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function buildReferenceId(type) {
  const prefix = type === 'fixed' ? 'ENQ-FD' : type === 'private' ? 'ENQ-PG' : 'ENQ-CT';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${Date.now().toString().slice(-4)}${rand}`;
}

export const createEnquiry = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const type = ['contact', 'fixed', 'private'].includes(body.type) ? body.type : 'contact';
  const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
  const mobileNumber = typeof body.mobileNumber === 'string' ? body.mobileNumber.replace(/\D/g, '') : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

  if (!customerName || mobileNumber.length < 10) {
    return res.status(400).json({
      success: false,
      message: 'Valid customer name and 10-digit mobile number are required.',
    });
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address.',
    });
  }

  if (type === 'contact' && (!body.message || !String(body.message).trim())) {
    return res.status(400).json({
      success: false,
      message: 'Please enter your enquiry message.',
    });
  }

  let pkgDoc = null;
  if (body.packageId) {
    pkgDoc = await TourPackage.findById(body.packageId).catch(() => null);
  }

  let foodSelection = 'Without Food';
  let packagePricePerPerson = 0;
  let foodAddonPricePerPerson = 0;
  let passengerCount = Number(body.passengerCount) || 0;
  let totalAmount = 0;

  if (pkgDoc) {
    if (!passengerCount) {
      passengerCount = (Number(body.adults) || 0) + (Number(body.children) || 0) || 1;
    }

    const requestedFood = ['Without Food', 'Veg', 'Non-Veg'].includes(body.foodSelection)
      ? body.foodSelection
      : 'Without Food';

    if (requestedFood !== 'Without Food') {
      if (!pkgDoc.foodAvailable) {
        return res.status(400).json({
          success: false,
          message: 'Optional food add-on is not available for the selected package.',
        });
      }
      if (requestedFood === 'Veg' && pkgDoc.foodType === 'Non-Veg') {
        return res.status(400).json({
          success: false,
          message: 'Veg food option is not enabled for the selected package.',
        });
      }
      if (requestedFood === 'Non-Veg' && pkgDoc.foodType === 'Veg') {
        return res.status(400).json({
          success: false,
          message: 'Non-Veg food option is not enabled for the selected package.',
        });
      }
    }

    foodSelection = requestedFood;
    packagePricePerPerson = Math.max(0, Number(pkgDoc.samplePricePerPerson) || 0);
    if (foodSelection === 'Veg') {
      foodAddonPricePerPerson = Math.max(0, Number(pkgDoc.vegFoodPrice) || 0);
    } else if (foodSelection === 'Non-Veg') {
      foodAddonPricePerPerson = Math.max(0, Number(pkgDoc.nonVegFoodPrice) || 0);
    } else {
      foodAddonPricePerPerson = 0;
    }
    totalAmount = (packagePricePerPerson + foodAddonPricePerPerson) * passengerCount;
  }

  const enquiry = await ContactEnquiry.create({
    ...body,
    referenceId: buildReferenceId(type),
    type,
    customerName,
    mobileNumber,
    email,
    tourPackage: pkgDoc ? pkgDoc._id : null,
    packageId: pkgDoc ? pkgDoc.id : body.packageId || '',
    packageTitle: pkgDoc ? pkgDoc.title : body.packageTitle || '',
    passengerCount,
    foodSelection,
    packagePricePerPerson,
    foodAddonPricePerPerson,
    totalAmount,
    status: 'New',
  });

  // Optional SMTP email notification (never blocks saving)
  const emailResult = await sendEnquiryNotification(enquiry);

  return res.status(201).json({
    success: true,
    data: enquiry,
    emailNotificationSent: emailResult.sent,
  });
});

export const getAllEnquiries = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.type && ['contact', 'fixed', 'private'].includes(req.query.type)) {
    filter.type = req.query.type;
  }
  if (req.query.status) {
    filter.status = req.query.status;
  }

  const enquiries = await ContactEnquiry.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: enquiries });
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const { status, notes } = req.body || {};
  const updates = {};
  if (status) updates.status = status;
  if (notes !== undefined) updates.notes = notes;

  const enquiry = await ContactEnquiry.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found.' });
  }
  return res.json({ success: true, data: enquiry });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await ContactEnquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) {
    return res.status(404).json({ success: false, message: 'Enquiry not found.' });
  }
  return res.json({ success: true, message: 'Enquiry deleted successfully.' });
});

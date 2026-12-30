import bcrypt from 'bcryptjs';
import { AdminUser } from '../models/AdminUser.js';
import { Bus } from '../models/Bus.js';
import { Destination } from '../models/Destination.js';
import { TourPackage } from '../models/TourPackage.js';
import { Driver } from '../models/Driver.js';
import { ActiveTrip } from '../models/ActiveTrip.js';
import { UpcomingTrip } from '../models/UpcomingTrip.js';
import { GalleryItem } from '../models/GalleryItem.js';
import { CustomerReview } from '../models/CustomerReview.js';
import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { WebsiteSettings } from '../models/WebsiteSettings.js';
import { env } from '../config/env.js';
import {
  SEED_ACTIVE_TRIPS,
  SEED_BUSES,
  SEED_DESTINATIONS,
  SEED_DRIVERS,
  SEED_ENQUIRIES,
  SEED_GALLERY,
  SEED_PACKAGES,
  SEED_REVIEWS,
  SEED_SETTINGS,
  SEED_UPCOMING_TRIPS,
} from '../utils/seedData.js';

export async function seedInitialAdmin() {
  if (!env.adminEmail || !env.adminPassword) {
    console.warn(
      '[seed] ADMIN_EMAIL / ADMIN_PASSWORD not set in backend/.env — skipping initial admin user creation.'
    );
    return null;
  }

  const normalizedEmail = env.adminEmail.trim().toLowerCase();
  const existing = await AdminUser.findOne({ email: normalizedEmail });
  if (existing) {
    return existing;
  }

  const passwordHash = await bcrypt.hash(env.adminPassword, 12);
  const created = await AdminUser.create({
    name: env.adminName || 'System Administrator',
    email: normalizedEmail,
    passwordHash,
    role: 'superadmin',
    isActive: true,
  });
  console.log(`[seed] Created initial admin user: ${created.email}`);
  return created;
}

/**
 * Idempotent database seed/migration for sample records.
 * Re-running never duplicates existing records.
 */
export async function seedDatabase({ onlyIfEmpty = false } = {}) {
  await WebsiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: SEED_SETTINGS },
    { upsert: true, new: true }
  );

  // Buses
  const busMap = new Map();
  for (const busData of SEED_BUSES) {
    let bus = await Bus.findOne({ registrationCode: busData.registrationCode });
    if (!bus && !onlyIfEmpty) {
      bus = await Bus.create(busData);
    } else if (!bus && onlyIfEmpty && (await Bus.countDocuments()) < SEED_BUSES.length) {
      bus = await Bus.create(busData);
    }
    if (bus) busMap.set(bus.registrationCode, bus);
  }
  if (busMap.size === 0) {
    const allBuses = await Bus.find();
    allBuses.forEach((b) => busMap.set(b.registrationCode, b));
  }

  // Destinations
  const destMap = new Map();
  for (const destData of SEED_DESTINATIONS) {
    let dest = await Destination.findOne({ name: destData.name });
    if (!dest && (!onlyIfEmpty || (await Destination.countDocuments()) < SEED_DESTINATIONS.length)) {
      dest = await Destination.create(destData);
    }
    if (dest) destMap.set(dest.name, dest);
  }
  if (destMap.size === 0) {
    const allDest = await Destination.find();
    allDest.forEach((d) => destMap.set(d.name, d));
  }

  // Tour Packages
  const pkgMap = new Map();
  for (const pkgData of SEED_PACKAGES) {
    let pkg = await TourPackage.findOne({ title: pkgData.title });
    const dest = destMap.get(pkgData.destinationName);
    const needsFoodBackfill =
      pkg &&
      pkg.isSamplePreview &&
      pkgData.foodAvailable &&
      !pkg.foodAvailable &&
      !pkg.vegFoodPrice &&
      !pkg.nonVegFoodPrice &&
      !pkg.vegFoodDetails &&
      !pkg.nonVegFoodDetails;

    if (!pkg && dest && (!onlyIfEmpty || (await TourPackage.countDocuments()) < SEED_PACKAGES.length)) {
      pkg = await TourPackage.create({
        ...pkgData,
        destination: dest._id,
      });
    } else if (needsFoodBackfill) {
      pkg.foodAvailable = pkgData.foodAvailable;
      pkg.foodType = pkgData.foodType;
      pkg.vegFoodPrice = pkgData.vegFoodPrice;
      pkg.nonVegFoodPrice = pkgData.nonVegFoodPrice;
      pkg.vegFoodDetails = pkgData.vegFoodDetails;
      pkg.nonVegFoodDetails = pkgData.nonVegFoodDetails;
      await pkg.save();
    }
    if (pkg) pkgMap.set(pkg.title, pkg);
  }
  if (pkgMap.size === 0) {
    const allPkgs = await TourPackage.find();
    allPkgs.forEach((p) => pkgMap.set(p.title, p));
  }

  // Drivers
  const driverMap = new Map();
  if (!onlyIfEmpty || (await Driver.countDocuments()) === 0) {
    for (const drvData of SEED_DRIVERS) {
      let drv = await Driver.findOne({ name: drvData.name });
      const bus = busMap.get(drvData.assignedBusReg);
      if (!drv) {
        drv = await Driver.create({
          name: drvData.name,
          role: drvData.role,
          licenseType: drvData.licenseType,
          assignedBus: bus?._id || null,
          assignedBusName: bus?.name || '',
          routeSpecialty: drvData.routeSpecialty,
          languages: drvData.languages,
          status: drvData.status,
          isSamplePreview: drvData.isSamplePreview,
        });
      }
      driverMap.set(drv.name, drv);
    }
  }

  // Active Trips
  if (!onlyIfEmpty || (await ActiveTrip.countDocuments()) === 0) {
    for (const tripData of SEED_ACTIVE_TRIPS) {
      const exists = await ActiveTrip.findOne({
        packageTitle: tripData.packageTitle,
        departureDate: tripData.departureDate,
      });
      if (!exists) {
        const pkg = pkgMap.get(tripData.packageTitle);
        const bus = busMap.get(tripData.busReg) || Array.from(busMap.values())[0];
        const drv = driverMap.get(tripData.driverName);
        if (bus) {
          await ActiveTrip.create({
            tourPackage: pkg?._id || null,
            packageTitle: tripData.packageTitle,
            destinationName: tripData.destinationName,
            bus: bus._id,
            busName: bus.name,
            busType: bus.climateType,
            driver: drv?._id || null,
            driverName: drv?.name || tripData.driverName,
            departureDate: tripData.departureDate,
            returnDate: tripData.returnDate,
            departureTime: tripData.departureTime,
            pickupLocation: tripData.pickupLocation,
            routeDetails: tripData.routeDetails,
            status: tripData.status,
            isSamplePreview: tripData.isSamplePreview,
          });
        }
      }
    }
  }

  // Upcoming Trips
  if (!onlyIfEmpty || (await UpcomingTrip.countDocuments()) === 0) {
    for (const upData of SEED_UPCOMING_TRIPS) {
      const exists = await UpcomingTrip.findOne({
        packageTitle: upData.packageTitle,
        departureDate: upData.departureDate,
      });
      if (!exists) {
        const pkg = pkgMap.get(upData.packageTitle);
        const bus = busMap.get(upData.busReg) || Array.from(busMap.values())[0];
        if (bus) {
          await UpcomingTrip.create({
            tourPackage: pkg?._id || null,
            packageTitle: upData.packageTitle,
            destinationName: upData.destinationName,
            bus: bus._id,
            busName: bus.name,
            busType: bus.climateType,
            departureDate: upData.departureDate,
            returnDate: upData.returnDate,
            pickupLocation: upData.pickupLocation,
            status: upData.status,
            isSamplePreview: upData.isSamplePreview,
          });
        }
      }
    }
  }

  // Gallery Items
  if (!onlyIfEmpty || (await GalleryItem.countDocuments()) === 0) {
    for (const gal of SEED_GALLERY) {
      const exists = await GalleryItem.findOne({ title: gal.title, url: gal.url });
      if (!exists) {
        await GalleryItem.create(gal);
      }
    }
  }

  // Customer Reviews
  if (!onlyIfEmpty || (await CustomerReview.countDocuments()) === 0) {
    for (const rev of SEED_REVIEWS) {
      const exists = await CustomerReview.findOne({
        customerName: rev.customerName,
        comment: rev.comment,
      });
      if (!exists) {
        await CustomerReview.create(rev);
      }
    }
  }

  // Enquiries
  if (!onlyIfEmpty || (await ContactEnquiry.countDocuments()) === 0) {
    for (const enq of SEED_ENQUIRIES) {
      const exists = await ContactEnquiry.findOne({ referenceId: enq.referenceId });
      if (!exists) {
        const pkg = enq.packageTitle ? pkgMap.get(enq.packageTitle) : null;
        await ContactEnquiry.create({
          ...enq,
          tourPackage: pkg?._id || null,
          packageId: pkg?.id || '',
        });
      }
    }
  }

  await seedInitialAdmin();
}

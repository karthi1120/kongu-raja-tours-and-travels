import { Bus } from '../models/Bus.js';
import { TourPackage } from '../models/TourPackage.js';
import { Destination } from '../models/Destination.js';
import { ActiveTrip } from '../models/ActiveTrip.js';
import { UpcomingTrip } from '../models/UpcomingTrip.js';
import { Driver } from '../models/Driver.js';
import { ContactEnquiry } from '../models/ContactEnquiry.js';
import { CustomerReview } from '../models/CustomerReview.js';
import { GalleryItem } from '../models/GalleryItem.js';
import { computeBusFleetSummary } from '../utils/busCompliance.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    buses,
    totalPackages,
    totalDestinations,
    totalActiveTrips,
    totalUpcomingTrips,
    totalDrivers,
    totalEnquiries,
    newEnquiries,
    totalReviews,
    totalGalleryItems,
  ] = await Promise.all([
    Bus.find(),
    TourPackage.countDocuments(),
    Destination.countDocuments(),
    ActiveTrip.countDocuments(),
    UpcomingTrip.countDocuments(),
    Driver.countDocuments(),
    ContactEnquiry.countDocuments(),
    ContactEnquiry.countDocuments({ status: 'New' }),
    CustomerReview.countDocuments(),
    GalleryItem.countDocuments(),
  ]);

  const fleetSummary = computeBusFleetSummary(buses);

  res.json({
    success: true,
    data: {
      totalBuses: fleetSummary.totalBuses,
      fleetSummary,
      totalPackages,
      totalDestinations,
      totalActiveTrips,
      totalUpcomingTrips,
      totalTrips: totalActiveTrips + totalUpcomingTrips,
      totalDrivers,
      totalEnquiries,
      newEnquiries,
      totalReviews,
      totalGalleryItems,
    },
  });
});

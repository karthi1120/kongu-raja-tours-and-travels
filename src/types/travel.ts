export type BusTypeOption = 'AC' | 'Non-AC';
export type PackageFoodType = 'Veg' | 'Non-Veg' | 'Both';
export type FoodSelectionOption = 'Without Food' | 'Veg' | 'Non-Veg';
export type EnquiryStatus = 'New' | 'Contacted' | 'Confirmed Manually' | 'Closed';

export type BusStatusOption =
  | 'Active'
  | 'Inactive'
  | 'Under Maintenance'
  | 'In Maintenance'
  | 'Scheduled';

export type ComplianceStatus = 'Valid' | 'Expiring Soon' | 'Expired' | 'Not Added';

export type PermitTypeOption = 'National Permit' | 'State Permit' | 'Tourist Permit';

export type ServiceTypeOption =
  | 'Regular Service'
  | 'Oil Change'
  | 'Engine Service'
  | 'Brake Service'
  | 'Tyre Replacement'
  | 'Battery Replacement'
  | 'AC Service'
  | 'General Repair';

export type TyreConditionOption = 'Good' | 'Average' | 'Needs Replacement';

export interface BusDocumentMetadata {
  documentId?: string;
  documentName?: string;
  documentUrl?: string;
}

export interface BusFcDetails extends BusDocumentMetadata {
  certificateNumber: string;
  issueDate: string;
  expiryDate: string;
  notes?: string;
}

export interface BusInsuranceDetails extends BusDocumentMetadata {
  companyName: string;
  policyNumber: string;
  insuranceType: string;
  startDate: string;
  expiryDate: string;
  premiumAmount: number;
  notes?: string;
}

export interface BusPermitItem extends BusDocumentMetadata {
  id: string;
  permitType: PermitTypeOption;
  permitNumber: string;
  issueDate: string;
  expiryDate: string;
  notes?: string;
}

export interface BusRoadTaxItem extends BusDocumentMetadata {
  id: string;
  receiptNumber: string;
  taxAmount: number;
  paymentDate: string;
  nextDueDate: string;
  paymentStatus: 'Paid' | 'Pending' | 'Overdue';
  notes?: string;
}

export interface BusPucDetails extends BusDocumentMetadata {
  certificateNumber: string;
  issueDate: string;
  expiryDate: string;
  notes?: string;
}

export interface BusServiceRecord extends BusDocumentMetadata {
  id: string;
  serviceType: ServiceTypeOption;
  serviceDate: string;
  odometerReading: number;
  serviceCenterName: string;
  description: string;
  cost: number;
  nextServiceDueDate: string;
  status: 'Completed' | 'Pending';
}

export interface BusTyreDetails {
  lastReplacementDate: string;
  condition: TyreConditionOption | '';
  notes?: string;
}

export interface BusBatteryDetails {
  installationDate: string;
  warrantyExpiryDate: string;
  brandModel?: string;
  notes?: string;
}

export interface BusTyreBatteryHistoryItem {
  id: string;
  itemType: 'Tyre' | 'Battery';
  actionDate: string;
  tyreCondition?: TyreConditionOption | '';
  brandOrSpec?: string;
  warrantyExpiryDate?: string;
  odometerReading?: number;
  cost?: number;
  notes?: string;
}

export interface Bus {
  id: string;
  name: string;
  registrationCode: string;
  manufacturer: string;
  busType: string;
  seatingCapacity: number;
  climateType: BusTypeOption;
  chassisNumber?: string;
  engineNumber?: string;
  manufacturingYear?: number | null;
  registrationDate?: string;
  facilities: string[];
  imageUrl: string;
  status: BusStatusOption;
  description: string;
  fcDetails?: BusFcDetails;
  insuranceDetails?: BusInsuranceDetails;
  permits?: BusPermitItem[];
  roadTaxRecords?: BusRoadTaxItem[];
  pucDetails?: BusPucDetails;
  serviceHistory?: BusServiceRecord[];
  tyreDetails?: BusTyreDetails;
  batteryDetails?: BusBatteryDetails;
  tyreBatteryHistory?: BusTyreBatteryHistoryItem[];
  isSamplePreview?: boolean;
}

export interface Destination {
  id: string;
  name: string;
  region: string;
  tagline: string;
  description: string;
  bestTimeToVisit: string;
  attractions: string[];
  imageUrl: string;
  isSamplePreview?: boolean;
}

export interface ItineraryDay {
  day: number;
  title: string;
  activities: string[];
}

export interface TourPackage {
  id: string;
  title: string;
  destinationId: string;
  destinationName: string;
  durationDays: number;
  durationLabel: string;
  samplePricePerPerson: number | null;
  priceNote: string;
  busType: BusTypeOption;
  departureDate: string;
  returnDate: string;
  imageUrl: string;
  highlights: string[];
  itinerary: ItineraryDay[];
  featured: boolean;
  foodAvailable?: boolean;
  foodType?: PackageFoodType;
  vegFoodPrice?: number;
  nonVegFoodPrice?: number;
  vegFoodDetails?: string;
  nonVegFoodDetails?: string;
  isSamplePreview?: boolean;
}

export interface ScheduledTrip {
  id: string;
  packageId: string;
  packageTitle: string;
  destinationName: string;
  busId: string;
  busName: string;
  busType: BusTypeOption;
  driverId?: string;
  driverName?: string;
  departureTime?: string;
  routeDetails?: string;
  departureDate: string;
  returnDate: string;
  pickupLocation: string;
  status: 'Scheduled' | 'Open for Enquiry' | 'In Progress' | 'Completed';
  isSamplePreview?: boolean;
}

export interface ContactEnquiry {
  id: string;
  referenceId: string;
  type: 'contact';
  customerName: string;
  mobileNumber: string;
  email: string;
  subject: string;
  message: string;
  packageId?: string;
  packageTitle?: string;
  passengerCount?: number;
  busPreference?: BusTypeOption;
  foodSelection?: FoodSelectionOption;
  packagePricePerPerson?: number;
  foodAddonPricePerPerson?: number;
  totalAmount?: number;
  status: EnquiryStatus;
  notes?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalBuses: number;
  totalPackages: number;
  totalDestinations: number;
  totalActiveTrips: number;
  totalUpcomingTrips: number;
  totalTrips: number;
  totalDrivers: number;
  totalEnquiries: number;
  newEnquiries: number;
  totalReviews: number;
  totalGalleryItems: number;
}

export interface DriverProfile {
  id: string;
  name: string;
  role: string;
  licenseType: string;
  assignedBusId: string;
  assignedBusName: string;
  routeSpecialty: string;
  languages: string;
  status: 'Available' | 'On Trip' | 'Off Duty';
  isSamplePreview?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Bus Photos' | 'Destination Photos' | 'Customer Travel Experiences';
  mediaType: 'image' | 'video';
  url: string;
  thumbnailUrl: string;
  caption: string;
  isSamplePreview?: boolean;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  location: string;
  destinationVisited: string;
  rating: number;
  comment: string;
  date: string;
  approved: boolean;
  isSamplePreview: boolean;
}

export interface FixedDepartureEnquiry {
  id: string;
  type: 'fixed';
  customerName: string;
  mobileNumber: string;
  email: string;
  packageId: string;
  packageTitle: string;
  travelDate: string;
  adults: number;
  children: number;
  busPreference: BusTypeOption;
  passengerCount?: number;
  foodSelection?: FoodSelectionOption;
  packagePricePerPerson?: number;
  foodAddonPricePerPerson?: number;
  totalAmount?: number;
  additionalRequirements: string;
  status: EnquiryStatus;
  notes?: string;
  createdAt: string;
}

export interface PrivateGroupEnquiry {
  id: string;
  type: 'private';
  customerName: string;
  mobileNumber: string;
  email: string;
  startingLocation: string;
  destination: string;
  journeyDate: string;
  returnDate: string;
  passengerCount: number;
  busPreference: BusTypeOption;
  tourDuration: string;
  foodAndAccommodation: string;
  additionalRequests: string;
  status: EnquiryStatus;
  notes?: string;
  createdAt: string;
}

export interface WebsiteSettings {
  companyName: string;
  location: string;
  logoText: string;
  logoImageUrl: string;
  phone: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  email: string;
  address: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  isPlaceholderContact: boolean;
}

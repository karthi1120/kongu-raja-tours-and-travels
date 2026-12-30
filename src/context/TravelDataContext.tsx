import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_WEBSITE_SETTINGS } from '../data/companyFacts';
import { apiRequest, getStoredSession } from '../services/apiClient';
import type {
  Bus,
  ContactEnquiry,
  CustomerReview,
  DashboardStats,
  Destination,
  DriverProfile,
  EnquiryStatus,
  FixedDepartureEnquiry,
  FoodSelectionOption,
  GalleryItem,
  PrivateGroupEnquiry,
  ScheduledTrip,
  TourPackage,
  WebsiteSettings,
} from '../types/travel';

interface ApiListResponse<T> {
  success: boolean;
  data: T[];
}

interface ApiItemResponse<T> {
  success: boolean;
  data: T;
}

interface TravelStoreState {
  settings: WebsiteSettings;
  buses: Bus[];
  destinations: Destination[];
  packages: TourPackage[];
  trips: ScheduledTrip[];
  upcomingTrips: ScheduledTrip[];
  drivers: DriverProfile[];
  gallery: GalleryItem[];
  reviews: CustomerReview[];
  fixedEnquiries: FixedDepartureEnquiry[];
  privateEnquiries: PrivateGroupEnquiry[];
  contactEnquiries: ContactEnquiry[];
  dashboardStats: DashboardStats | null;
}

const EMPTY_STORE: TravelStoreState = {
  settings: DEFAULT_WEBSITE_SETTINGS,
  buses: [],
  destinations: [],
  packages: [],
  trips: [],
  upcomingTrips: [],
  drivers: [],
  gallery: [],
  reviews: [],
  fixedEnquiries: [],
  privateEnquiries: [],
  contactEnquiries: [],
  dashboardStats: null,
};

interface TravelContextValue extends TravelStoreState {
  isHydrated: boolean;
  isLoading: boolean;
  apiError: string | null;
  clearApiError: () => void;
  refreshPublicData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  updateSettings: (next: WebsiteSettings) => Promise<WebsiteSettings>;
  addBus: (bus: Omit<Bus, 'id'>) => Promise<Bus>;
  updateBus: (bus: Bus) => Promise<Bus>;
  deleteBus: (id: string) => Promise<void>;
  addPackage: (pkg: Omit<TourPackage, 'id'>) => Promise<TourPackage>;
  updatePackage: (pkg: TourPackage) => Promise<TourPackage>;
  deletePackage: (id: string) => Promise<void>;
  addDestination: (dest: Omit<Destination, 'id'>) => Promise<Destination>;
  updateDestination: (dest: Destination) => Promise<Destination>;
  deleteDestination: (id: string) => Promise<void>;
  addTrip: (trip: Omit<ScheduledTrip, 'id'>) => Promise<ScheduledTrip>;
  updateTrip: (trip: ScheduledTrip) => Promise<ScheduledTrip>;
  deleteTrip: (id: string) => Promise<void>;
  addUpcomingTrip: (trip: Omit<ScheduledTrip, 'id'>) => Promise<ScheduledTrip>;
  updateUpcomingTrip: (trip: ScheduledTrip) => Promise<ScheduledTrip>;
  deleteUpcomingTrip: (id: string) => Promise<void>;
  addDriver: (driver: Omit<DriverProfile, 'id'>) => Promise<DriverProfile>;
  updateDriver: (driver: DriverProfile) => Promise<DriverProfile>;
  deleteDriver: (id: string) => Promise<void>;
  submitContactEnquiry: (payload: {
    customerName: string;
    mobileNumber: string;
    email?: string;
    subject?: string;
    message: string;
    packageId?: string;
    passengerCount?: number;
    busPreference?: 'AC' | 'Non-AC';
    foodSelection?: FoodSelectionOption;
  }) => Promise<ContactEnquiry>;
  submitFixedEnquiry: (
    enquiry: Omit<FixedDepartureEnquiry, 'id' | 'type' | 'status' | 'createdAt'>
  ) => Promise<FixedDepartureEnquiry>;
  updateFixedEnquiryStatus: (id: string, status: EnquiryStatus, notes?: string) => Promise<void>;
  deleteFixedEnquiry: (id: string) => Promise<void>;
  submitPrivateEnquiry: (
    enquiry: Omit<PrivateGroupEnquiry, 'id' | 'type' | 'status' | 'createdAt'>
  ) => Promise<PrivateGroupEnquiry>;
  updatePrivateEnquiryStatus: (id: string, status: EnquiryStatus, notes?: string) => Promise<void>;
  deletePrivateEnquiry: (id: string) => Promise<void>;
  updateContactEnquiryStatus: (id: string, status: EnquiryStatus, notes?: string) => Promise<void>;
  deleteContactEnquiry: (id: string) => Promise<void>;
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => Promise<GalleryItem>;
  updateGalleryItem: (item: GalleryItem) => Promise<GalleryItem>;
  deleteGalleryItem: (id: string) => Promise<void>;
  addReview: (review: Omit<CustomerReview, 'id'>) => Promise<CustomerReview>;
  updateReview: (review: CustomerReview) => Promise<CustomerReview>;
  deleteReview: (id: string) => Promise<void>;
}

const TravelDataContext = createContext<TravelContextValue | undefined>(undefined);

type RawEnquiry = (FixedDepartureEnquiry | PrivateGroupEnquiry | ContactEnquiry) & {
  referenceId?: string;
};

function partitionEnquiries(all: RawEnquiry[]) {
  const fixedEnquiries: FixedDepartureEnquiry[] = [];
  const privateEnquiries: PrivateGroupEnquiry[] = [];
  const contactEnquiries: ContactEnquiry[] = [];

  for (const item of all) {
    if (item.type === 'fixed') {
      fixedEnquiries.push(item as FixedDepartureEnquiry);
    } else if (item.type === 'private') {
      privateEnquiries.push(item as PrivateGroupEnquiry);
    } else {
      contactEnquiries.push(item as ContactEnquiry);
    }
  }

  return { fixedEnquiries, privateEnquiries, contactEnquiries };
}

export const TravelDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<TravelStoreState>(EMPTY_STORE);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const clearApiError = useCallback(() => setApiError(null), []);

  const refreshPublicData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        settingsRes,
        busesRes,
        destinationsRes,
        packagesRes,
        activeTripsRes,
        upcomingTripsRes,
        driversRes,
        galleryRes,
        reviewsRes,
      ] = await Promise.all([
        apiRequest<ApiItemResponse<WebsiteSettings>>('/api/settings'),
        apiRequest<ApiListResponse<Bus>>(
          getStoredSession()?.token ? '/api/buses/admin/all' : '/api/buses',
          { auth: Boolean(getStoredSession()?.token) }
        ),
        apiRequest<ApiListResponse<Destination>>('/api/destinations'),
        apiRequest<ApiListResponse<TourPackage>>('/api/packages'),
        apiRequest<ApiListResponse<ScheduledTrip>>('/api/active-trips'),
        apiRequest<ApiListResponse<ScheduledTrip>>('/api/upcoming-trips'),
        apiRequest<ApiListResponse<DriverProfile>>('/api/drivers'),
        apiRequest<ApiListResponse<GalleryItem>>('/api/gallery'),
        apiRequest<ApiListResponse<CustomerReview>>('/api/reviews'),
      ]);

      setStore((prev) => ({
        ...prev,
        settings: settingsRes.data || DEFAULT_WEBSITE_SETTINGS,
        buses: busesRes.data || [],
        destinations: destinationsRes.data || [],
        packages: packagesRes.data || [],
        trips: activeTripsRes.data || [],
        upcomingTrips: upcomingTripsRes.data || [],
        drivers: driversRes.data || [],
        gallery: galleryRes.data || [],
        reviews:
          getStoredSession()?.token && prev.reviews.length > 0
            ? prev.reviews
            : reviewsRes.data || [],
      }));
      setApiError(null);
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to server. Please check that the backend API is running.'
      );
    } finally {
      setIsHydrated(true);
      setIsLoading(false);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    const session = getStoredSession();
    if (!session?.token) return;

    try {
      const [enquiriesRes, allReviewsRes, statsRes, adminBusesRes] = await Promise.all([
        apiRequest<ApiListResponse<RawEnquiry>>('/api/enquiries', { auth: true }),
        apiRequest<ApiListResponse<CustomerReview>>('/api/reviews/all', { auth: true }),
        apiRequest<ApiItemResponse<DashboardStats>>('/api/dashboard/stats', { auth: true }),
        apiRequest<ApiListResponse<Bus>>('/api/buses/admin/all', { auth: true }),
      ]);

      const { fixedEnquiries, privateEnquiries, contactEnquiries } = partitionEnquiries(
        enquiriesRes.data || []
      );

      setStore((prev) => ({
        ...prev,
        buses: adminBusesRes.data || prev.buses,
        fixedEnquiries,
        privateEnquiries,
        contactEnquiries,
        reviews: allReviewsRes.data || prev.reviews,
        dashboardStats: statsRes.data || null,
      }));
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to load admin dashboard data.');
    }
  }, []);

  useEffect(() => {
    void refreshPublicData().then(() => {
      if (getStoredSession()?.token) {
        return refreshAdminData();
      }
      return undefined;
    });
  }, [refreshPublicData, refreshAdminData]);

  const syncStatsIfAdmin = useCallback(async () => {
    if (!getStoredSession()?.token) return;
    try {
      const statsRes = await apiRequest<ApiItemResponse<DashboardStats>>('/api/dashboard/stats', {
        auth: true,
      });
      setStore((prev) => ({ ...prev, dashboardStats: statsRes.data }));
    } catch {
      // Non-blocking stats refresh
    }
  }, []);

  const updateSettings = async (next: WebsiteSettings) => {
    const res = await apiRequest<ApiItemResponse<WebsiteSettings>>('/api/settings', {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(next),
    });
    setStore((prev) => ({ ...prev, settings: res.data }));
    return res.data;
  };

  const addBus = async (bus: Omit<Bus, 'id'>) => {
    const res = await apiRequest<ApiItemResponse<Bus>>('/api/buses', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(bus),
    });
    setStore((prev) => ({ ...prev, buses: [res.data, ...prev.buses] }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const updateBus = async (bus: Bus) => {
    const res = await apiRequest<ApiItemResponse<Bus>>(`/api/buses/${bus.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(bus),
    });
    setStore((prev) => ({
      ...prev,
      buses: prev.buses.map((b) => (b.id === bus.id ? res.data : b)),
    }));
    return res.data;
  };

  const deleteBus = async (id: string) => {
    await apiRequest(`/api/buses/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({ ...prev, buses: prev.buses.filter((b) => b.id !== id) }));
    void syncStatsIfAdmin();
  };

  const addPackage = async (pkg: Omit<TourPackage, 'id'>) => {
    const res = await apiRequest<ApiItemResponse<TourPackage>>('/api/packages', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(pkg),
    });
    setStore((prev) => ({ ...prev, packages: [res.data, ...prev.packages] }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const updatePackage = async (pkg: TourPackage) => {
    const res = await apiRequest<ApiItemResponse<TourPackage>>(`/api/packages/${pkg.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(pkg),
    });
    setStore((prev) => ({
      ...prev,
      packages: prev.packages.map((p) => (p.id === pkg.id ? res.data : p)),
    }));
    return res.data;
  };

  const deletePackage = async (id: string) => {
    await apiRequest(`/api/packages/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({ ...prev, packages: prev.packages.filter((p) => p.id !== id) }));
    void syncStatsIfAdmin();
  };

  const addDestination = async (dest: Omit<Destination, 'id'>) => {
    const res = await apiRequest<ApiItemResponse<Destination>>('/api/destinations', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(dest),
    });
    setStore((prev) => ({ ...prev, destinations: [...prev.destinations, res.data] }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const updateDestination = async (dest: Destination) => {
    const res = await apiRequest<ApiItemResponse<Destination>>(`/api/destinations/${dest.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(dest),
    });
    setStore((prev) => ({
      ...prev,
      destinations: prev.destinations.map((d) => (d.id === dest.id ? res.data : d)),
    }));
    return res.data;
  };

  const deleteDestination = async (id: string) => {
    await apiRequest(`/api/destinations/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({
      ...prev,
      destinations: prev.destinations.filter((d) => d.id !== id),
    }));
    void syncStatsIfAdmin();
  };

  const addTrip = async (trip: Omit<ScheduledTrip, 'id'>) => {
    const res = await apiRequest<ApiItemResponse<ScheduledTrip>>('/api/active-trips', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(trip),
    });
    setStore((prev) => ({ ...prev, trips: [res.data, ...prev.trips] }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const updateTrip = async (trip: ScheduledTrip) => {
    const res = await apiRequest<ApiItemResponse<ScheduledTrip>>(`/api/active-trips/${trip.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(trip),
    });
    setStore((prev) => ({
      ...prev,
      trips: prev.trips.map((t) => (t.id === trip.id ? res.data : t)),
    }));
    return res.data;
  };

  const deleteTrip = async (id: string) => {
    await apiRequest(`/api/active-trips/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({ ...prev, trips: prev.trips.filter((t) => t.id !== id) }));
    void syncStatsIfAdmin();
  };

  const addUpcomingTrip = async (trip: Omit<ScheduledTrip, 'id'>) => {
    const res = await apiRequest<ApiItemResponse<ScheduledTrip>>('/api/upcoming-trips', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(trip),
    });
    setStore((prev) => ({ ...prev, upcomingTrips: [res.data, ...prev.upcomingTrips] }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const updateUpcomingTrip = async (trip: ScheduledTrip) => {
    const res = await apiRequest<ApiItemResponse<ScheduledTrip>>(`/api/upcoming-trips/${trip.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(trip),
    });
    setStore((prev) => ({
      ...prev,
      upcomingTrips: prev.upcomingTrips.map((t) => (t.id === trip.id ? res.data : t)),
    }));
    return res.data;
  };

  const deleteUpcomingTrip = async (id: string) => {
    await apiRequest(`/api/upcoming-trips/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({
      ...prev,
      upcomingTrips: prev.upcomingTrips.filter((t) => t.id !== id),
    }));
    void syncStatsIfAdmin();
  };

  const addDriver = async (driver: Omit<DriverProfile, 'id'>) => {
    const res = await apiRequest<ApiItemResponse<DriverProfile>>('/api/drivers', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(driver),
    });
    setStore((prev) => ({ ...prev, drivers: [res.data, ...prev.drivers] }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const updateDriver = async (driver: DriverProfile) => {
    const res = await apiRequest<ApiItemResponse<DriverProfile>>(`/api/drivers/${driver.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(driver),
    });
    setStore((prev) => ({
      ...prev,
      drivers: prev.drivers.map((d) => (d.id === driver.id ? res.data : d)),
    }));
    return res.data;
  };

  const deleteDriver = async (id: string) => {
    await apiRequest(`/api/drivers/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({ ...prev, drivers: prev.drivers.filter((d) => d.id !== id) }));
    void syncStatsIfAdmin();
  };

  const submitContactEnquiry = async (payload: {
    customerName: string;
    mobileNumber: string;
    email?: string;
    subject?: string;
    message: string;
    packageId?: string;
    passengerCount?: number;
    busPreference?: 'AC' | 'Non-AC';
    foodSelection?: FoodSelectionOption;
  }) => {
    const res = await apiRequest<ApiItemResponse<ContactEnquiry>>('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify({ ...payload, type: 'contact' }),
    });
    setStore((prev) => ({
      ...prev,
      contactEnquiries: [res.data, ...prev.contactEnquiries],
    }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const submitFixedEnquiry = async (
    enquiry: Omit<FixedDepartureEnquiry, 'id' | 'type' | 'status' | 'createdAt'>
  ) => {
    const res = await apiRequest<ApiItemResponse<FixedDepartureEnquiry>>('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify({ ...enquiry, type: 'fixed' }),
    });
    setStore((prev) => ({
      ...prev,
      fixedEnquiries: [res.data, ...prev.fixedEnquiries],
    }));
    return res.data;
  };

  const updateFixedEnquiryStatus = async (id: string, status: EnquiryStatus, notes?: string) => {
    const res = await apiRequest<ApiItemResponse<FixedDepartureEnquiry>>(`/api/enquiries/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status, notes }),
    });
    setStore((prev) => ({
      ...prev,
      fixedEnquiries: prev.fixedEnquiries.map((e) => (e.id === id ? res.data : e)),
    }));
    void syncStatsIfAdmin();
  };

  const deleteFixedEnquiry = async (id: string) => {
    await apiRequest(`/api/enquiries/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({
      ...prev,
      fixedEnquiries: prev.fixedEnquiries.filter((e) => e.id !== id),
    }));
    void syncStatsIfAdmin();
  };

  const submitPrivateEnquiry = async (
    enquiry: Omit<PrivateGroupEnquiry, 'id' | 'type' | 'status' | 'createdAt'>
  ) => {
    const res = await apiRequest<ApiItemResponse<PrivateGroupEnquiry>>('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify({ ...enquiry, type: 'private' }),
    });
    setStore((prev) => ({
      ...prev,
      privateEnquiries: [res.data, ...prev.privateEnquiries],
    }));
    return res.data;
  };

  const updatePrivateEnquiryStatus = async (id: string, status: EnquiryStatus, notes?: string) => {
    const res = await apiRequest<ApiItemResponse<PrivateGroupEnquiry>>(`/api/enquiries/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status, notes }),
    });
    setStore((prev) => ({
      ...prev,
      privateEnquiries: prev.privateEnquiries.map((e) => (e.id === id ? res.data : e)),
    }));
    void syncStatsIfAdmin();
  };

  const deletePrivateEnquiry = async (id: string) => {
    await apiRequest(`/api/enquiries/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({
      ...prev,
      privateEnquiries: prev.privateEnquiries.filter((e) => e.id !== id),
    }));
    void syncStatsIfAdmin();
  };

  const updateContactEnquiryStatus = async (id: string, status: EnquiryStatus, notes?: string) => {
    const res = await apiRequest<ApiItemResponse<ContactEnquiry>>(`/api/enquiries/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status, notes }),
    });
    setStore((prev) => ({
      ...prev,
      contactEnquiries: prev.contactEnquiries.map((e) => (e.id === id ? res.data : e)),
    }));
    void syncStatsIfAdmin();
  };

  const deleteContactEnquiry = async (id: string) => {
    await apiRequest(`/api/enquiries/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({
      ...prev,
      contactEnquiries: prev.contactEnquiries.filter((e) => e.id !== id),
    }));
    void syncStatsIfAdmin();
  };

  const addGalleryItem = async (item: Omit<GalleryItem, 'id'>) => {
    const res = await apiRequest<ApiItemResponse<GalleryItem>>('/api/gallery', {
      method: 'POST',
      auth: true,
      body: JSON.stringify(item),
    });
    setStore((prev) => ({ ...prev, gallery: [res.data, ...prev.gallery] }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const updateGalleryItem = async (item: GalleryItem) => {
    const res = await apiRequest<ApiItemResponse<GalleryItem>>(`/api/gallery/${item.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(item),
    });
    setStore((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) => (g.id === item.id ? res.data : g)),
    }));
    return res.data;
  };

  const deleteGalleryItem = async (id: string) => {
    await apiRequest(`/api/gallery/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({ ...prev, gallery: prev.gallery.filter((g) => g.id !== id) }));
    void syncStatsIfAdmin();
  };

  const addReview = async (review: Omit<CustomerReview, 'id'>) => {
    const res = await apiRequest<ApiItemResponse<CustomerReview>>('/api/reviews', {
      method: 'POST',
      body: JSON.stringify(review),
    });
    setStore((prev) => ({ ...prev, reviews: [res.data, ...prev.reviews] }));
    void syncStatsIfAdmin();
    return res.data;
  };

  const updateReview = async (review: CustomerReview) => {
    const res = await apiRequest<ApiItemResponse<CustomerReview>>(`/api/reviews/${review.id}`, {
      method: 'PUT',
      auth: true,
      body: JSON.stringify(review),
    });
    setStore((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === review.id ? res.data : r)),
    }));
    return res.data;
  };

  const deleteReview = async (id: string) => {
    await apiRequest(`/api/reviews/${id}`, { method: 'DELETE', auth: true });
    setStore((prev) => ({ ...prev, reviews: prev.reviews.filter((r) => r.id !== id) }));
    void syncStatsIfAdmin();
  };

  return (
    <TravelDataContext.Provider
      value={{
        ...store,
        isHydrated,
        isLoading,
        apiError,
        clearApiError,
        refreshPublicData,
        refreshAdminData,
        updateSettings,
        addBus,
        updateBus,
        deleteBus,
        addPackage,
        updatePackage,
        deletePackage,
        addDestination,
        updateDestination,
        deleteDestination,
        addTrip,
        updateTrip,
        deleteTrip,
        addUpcomingTrip,
        updateUpcomingTrip,
        deleteUpcomingTrip,
        addDriver,
        updateDriver,
        deleteDriver,
        submitContactEnquiry,
        submitFixedEnquiry,
        updateFixedEnquiryStatus,
        deleteFixedEnquiry,
        submitPrivateEnquiry,
        updatePrivateEnquiryStatus,
        deletePrivateEnquiry,
        updateContactEnquiryStatus,
        deleteContactEnquiry,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        addReview,
        updateReview,
        deleteReview,
      }}
    >
      {children}
    </TravelDataContext.Provider>
  );
};

export function useTravelData() {
  const ctx = useContext(TravelDataContext);
  if (!ctx) {
    throw new Error('useTravelData must be used inside TravelDataProvider');
  }
  return ctx;
}

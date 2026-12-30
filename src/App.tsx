import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { TravelDataProvider } from './context/TravelDataContext';
import { CustomerLayout } from './components/layout/CustomerLayout';
import { HomeAboutPage } from './pages/HomeAboutPage';
import { FleetGalleryPage } from './pages/FleetGalleryPage';
import { PackagesPage } from './pages/PackagesPage';
import { ActiveTripsPage } from './pages/ActiveTripsPage';
import { DriversPage } from './pages/DriversPage';
import { ReviewsContactPage } from './pages/ReviewsContactPage';
import { AdminPage } from './pages/AdminPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <TravelDataProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Separate Admin Login & Dashboard (outside CustomerLayout) */}
          <Route path="/admin" element={<AdminPage />} />

          {/* Customer Navigation Modules */}
          <Route
            path="/"
            element={
              <CustomerLayout>
                <HomeAboutPage />
              </CustomerLayout>
            }
          />
          <Route
            path="/fleet-gallery"
            element={
              <CustomerLayout>
                <FleetGalleryPage />
              </CustomerLayout>
            }
          />
          <Route
            path="/packages"
            element={
              <CustomerLayout>
                <PackagesPage />
              </CustomerLayout>
            }
          />
          <Route
            path="/active-trips"
            element={
              <CustomerLayout>
                <ActiveTripsPage />
              </CustomerLayout>
            }
          />
          <Route
            path="/drivers"
            element={
              <CustomerLayout>
                <DriversPage />
              </CustomerLayout>
            }
          />
          <Route
            path="/reviews-contact"
            element={
              <CustomerLayout>
                <ReviewsContactPage />
              </CustomerLayout>
            }
          />

          {/* Legacy route redirects */}
          <Route path="/trips-drivers" element={<Navigate to="/active-trips" replace />} />
          <Route path="/about-fleet" element={<Navigate to="/fleet-gallery" replace />} />
          <Route path="/gallery" element={<Navigate to="/fleet-gallery" replace />} />
          <Route path="/contact" element={<Navigate to="/reviews-contact" replace />} />

          {/* Redirect unknown routes to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </TravelDataProvider>
  );
};

export default App;

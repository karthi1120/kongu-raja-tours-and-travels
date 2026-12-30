import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BusFront,
  Calendar,
  MapPin,
  Search,
  UserCheck,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import { buildWhatsAppUrl, formatDateReadable } from '../utils/whatsapp';
import {
  EmptyState,
  SectionHeading,
  StatusBadge,
  WhatsAppActionLink,
} from '../components/common/UIComponents';

export const ActiveTripsPage: React.FC = () => {
  const { trips, upcomingTrips, settings } = useTravelData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Open for Enquiry' | 'Scheduled' | 'In Progress' | 'Completed'
  >('All');

  const filteredTrips = useMemo(() => {
    return trips.filter((t) => {
      const sMatch =
        !search.trim() ||
        t.packageTitle.toLowerCase().includes(search.toLowerCase()) ||
        t.destinationName.toLowerCase().includes(search.toLowerCase()) ||
        t.busName.toLowerCase().includes(search.toLowerCase()) ||
        (t.driverName && t.driverName.toLowerCase().includes(search.toLowerCase()));
      const stMatch = statusFilter === 'All' || t.status === statusFilter;
      return sMatch && stMatch;
    });
  }, [trips, search, statusFilter]);

  return (
    <div>
      {/* Banner */}
      <section className="kr-banner-bg py-16 text-white border-b-2 border-[#D4AF37]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#F0D77B]">
            Active Trips Schedule
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            Active &amp; Upcoming Trips
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Track scheduled and active coach departures from Perundurai alongside assigned Ashok
            Leyland 54-seat buses, pickup points, and enquiry availability.
          </p>
        </div>
      </section>

      {/* Active Trips Section */}
      <section className="py-14 kr-ambient-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Departure Schedule"
            title="Active Coach Departures"
            subtitle="Check departure dates, pickup points in Perundurai, and assigned 54-seat AC or Non-AC coaches."
          />

          {/* Search & Status Filter */}
          <div className="mb-8 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto rounded-2xl kr-glass-light p-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search trip by destination, package, coach, or driver..."
                className="w-full rounded-xl border border-slate-300 bg-white/85 py-2.5 pl-9 pr-3 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as
                    | 'All'
                    | 'Open for Enquiry'
                    | 'Scheduled'
                    | 'In Progress'
                    | 'Completed'
                )
              }
              className="rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            >
              <option value="All">All Trip Statuses</option>
              <option value="Open for Enquiry">Open for Enquiry</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {filteredTrips.length === 0 ? (
            <EmptyState
              title="No matching active trips found"
              description="Try clearing the search query or switching trip status filters."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('All');
                  }}
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Show All Active Trips
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredTrips.map((trip) => (
                <article
                  key={trip.id}
                  className="relative overflow-hidden flex flex-col justify-between rounded-2xl kr-glass-light p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/70"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 kr-gold-gradient" />
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <StatusBadge status={trip.status} />
                      <StatusBadge status={trip.busType} />
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                      {trip.packageTitle}
                    </h3>
                    <p className="mt-1 text-xs font-bold text-[#9A7414]">
                      Destination: {trip.destinationName}
                    </p>

                    <div className="mt-4 space-y-2.5 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-[#D4AF37] shrink-0" />
                        <span>
                          {formatDateReadable(trip.departureDate)} →{' '}
                          {formatDateReadable(trip.returnDate)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <BusFront className="h-4 w-4 text-[#D4AF37] shrink-0" />
                        <span>{trip.busName} (54 Seats)</span>
                      </div>
                      {trip.driverName && (
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-4 w-4 text-[#D4AF37] shrink-0" />
                          <span>Driver: {trip.driverName}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0" />
                        <span>
                          Pickup: {trip.pickupLocation}
                          {trip.departureTime ? ` (${trip.departureTime})` : ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                    <Link
                      to={`/reviews-contact?subject=${encodeURIComponent(`Trip Enquiry: ${trip.packageTitle} (${trip.departureDate})`)}`}
                      className="flex-1 inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#143258]"
                    >
                      Enquire Now
                    </Link>
                    <WhatsAppActionLink
                      href={buildWhatsAppUrl(
                        settings.whatsappNumber,
                        `Hello ${settings.companyName}, I want to enquire about the trip: ${trip.packageTitle} (${trip.departureDate}).`
                      )}
                      label="WhatsApp"
                    />
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Upcoming Trips Section */}
          {upcomingTrips.length > 0 && (
            <div className="mt-14 pt-12 border-t border-slate-200/80">
              <SectionHeading
                eyebrow="Planned Dates"
                title="Upcoming Scheduled Trips"
                subtitle="Reserve seats early or submit a group enquiry for upcoming departures."
              />

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcomingTrips.map((trip) => (
                  <article
                    key={trip.id}
                    className="relative overflow-hidden flex flex-col justify-between rounded-2xl kr-glass-light p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/70"
                  >
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#0B1F3A] to-[#1D4E89]" />
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <StatusBadge status={trip.status} />
                        <StatusBadge status={trip.busType} />
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                        {trip.packageTitle}
                      </h3>
                      <p className="mt-1 text-xs font-bold text-[#9A7414]">
                        Destination: {trip.destinationName}
                      </p>

                      <div className="mt-4 space-y-2.5 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-[#D4AF37] shrink-0" />
                          <span>
                            {formatDateReadable(trip.departureDate)} →{' '}
                            {formatDateReadable(trip.returnDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BusFront className="h-4 w-4 text-[#D4AF37] shrink-0" />
                          <span>{trip.busName} (54 Seats)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0" />
                          <span>Pickup: {trip.pickupLocation}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                      <Link
                        to={`/reviews-contact?subject=${encodeURIComponent(`Upcoming Trip Enquiry: ${trip.packageTitle} (${trip.departureDate})`)}`}
                        className="flex-1 inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#143258]"
                      >
                        Enquire Now
                      </Link>
                      <WhatsAppActionLink
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          `Hello ${settings.companyName}, I want to enquire about the upcoming trip: ${trip.packageTitle} (${trip.departureDate}).`
                        )}
                        label="WhatsApp"
                      />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

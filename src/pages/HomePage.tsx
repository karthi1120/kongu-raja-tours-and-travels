import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BusFront,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import { VERIFIED_COMPANY_FACTS } from '../data/companyFacts';
import type { TourPackage } from '../types/travel';
import { buildWhatsAppUrl, formatDateReadable } from '../utils/whatsapp';
import { SectionHeading, StatusBadge, WhatsAppActionLink } from '../components/common/UIComponents';
import { PackageCard } from '../components/packages/PackageCard';
import { PackageDetailModal } from '../components/packages/PackageDetailModal';

export const HomePage: React.FC = () => {
  const { settings, packages, destinations, trips, buses, reviews } = useTravelData();
  const [selectedPkg, setSelectedPkg] = useState<TourPackage | null>(null);

  const featuredPackages = packages.filter((p) => p.featured).slice(0, 3);
  const approvedReviews = reviews.filter((r) => r.approved);
  const selectedDestination = selectedPkg
    ? destinations.find((d) => d.id === selectedPkg.destinationId)
    : undefined;

  const generalWhatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I would like to enquire about upcoming tours or hiring a 54-seat Ashok Leyland Tourist Coach.`
  );

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#0B1F3A] text-white">
        <div className="absolute inset-0">
          <img
            src="/images/hero-banner.jpg"
            alt="Kongu Raja Tours and Travels Tourist Coach on scenic hill highway"
            className="h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1F3A]/95 via-[#0B1F3A]/80 to-[#0B1F3A]/45" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="max-w-2xl animate-fade-in-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#F7E396]">
              <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>{VERIFIED_COMPANY_FACTS.cityState}</span>
            </span>

            <h1 className="mt-5 font-display text-3xl sm:text-5xl font-extrabold leading-tight tracking-tight text-white">
              Travel Together in Comfort with{' '}
              <span className="text-[#D4AF37]">{settings.companyName}</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-200">
              Dedicated <strong>Ashok Leyland 54-Seat Tourist Coaches</strong> (AC &amp; Non-AC)
              from Perundurai for fixed departure tours and custom private group journeys across
              South India.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D4AF37] px-6 py-3.5 text-sm font-bold text-[#0B1F3A] shadow-lg transition-all hover:bg-[#C59B27] hover:-translate-y-0.5"
              >
                <span>Send Tour Enquiry</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/packages"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
              >
                <span>Explore Tour Packages</span>
              </Link>
              <WhatsAppActionLink
                href={generalWhatsappUrl}
                label="WhatsApp Enquiry"
                size="md"
                className="rounded-xl px-5 py-3.5"
              />
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-white/15 pt-6 text-xs sm:text-sm">
              <div>
                <p className="text-[#D4AF37] font-bold">Ashok Leyland</p>
                <p className="text-slate-300">Tourist Coach Fleet</p>
              </div>
              <div>
                <p className="text-[#D4AF37] font-bold">54-Seater Capacity</p>
                <p className="text-slate-300">AC &amp; Non-AC Options</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-[#D4AF37] font-bold">Enquiry-Based Booking</p>
                <p className="text-slate-300">Personal Phone / WhatsApp Care</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Introduction */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block rounded-full bg-[#D4AF37]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#B69121]">
                Welcome to {settings.companyName}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A]">
                Reliable Group &amp; Family Coach Travel from Perundurai
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Based in <strong>Perundurai, Tamil Nadu</strong>, {settings.companyName} specializes
                in organized fixed departure tours and private group coach charters. Whether you are
                planning a family hill-station holiday, an educational institution trip, a temple
                pilgrimage, or a corporate outing, our 54-seater Ashok Leyland Tourist Coaches are
                built for smooth, unified group travel.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    icon: BusFront,
                    title: '54-Seat Ashok Leyland Coaches',
                    desc: 'Available in both climate-controlled AC and breezy Non-AC variants.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Transparent Enquiry Process',
                    desc: 'No online payment pressure—submit an enquiry and confirm directly with us.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3 rounded-xl border border-slate-200 bg-[#F4F6F9] p-4"
                  >
                    <item.icon className="h-6 w-6 text-[#D4AF37] shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-sm text-[#0B1F3A]">{item.title}</h3>
                      <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <Link
                  to="/about-fleet"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1F3A] hover:text-[#B69121] transition-colors"
                >
                  <span>Read more about our company &amp; fleet</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl border-2 border-[#D4AF37]/40 shadow-xl">
                <img
                  src="/images/bus-interior.jpg"
                  alt="Spacious 54-seat tourist coach interior"
                  className="h-80 w-full object-cover"
                />
                <div className="bg-[#0B1F3A] px-5 py-4 text-white">
                  <p className="text-xs uppercase tracking-wider text-[#D4AF37] font-semibold">
                    Tourist Coach Comfort
                  </p>
                  <p className="text-sm mt-0.5 text-slate-200">
                    Spacious 54-seater coach layout designed for long-distance group comfort.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Tour Packages */}
      <section className="py-16 bg-[#F4F6F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Curated Journeys (Sample Preview)"
            title="Featured Tour Packages"
            subtitle="Explore sample fixed-departure tour packages departing from Perundurai. Select any package to inspect the day-wise itinerary or send an enquiry."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredPackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} onViewDetails={setSelectedPkg} />
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/packages"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#143258] transition-colors shadow-sm"
            >
              <span>View All Tour Packages &amp; Filters</span>
              <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Popular Destinations */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="South India Highlights"
            title="Popular Destinations"
            subtitle="From misty Western Ghats hill stations to heritage palaces and coastal temples."
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <Link
                key={dest.id}
                to={`/packages?destination=${encodeURIComponent(dest.name)}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-[#0B1F3A] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="h-60 overflow-hidden">
                  <img
                    src={dest.imageUrl}
                    alt={dest.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-90"
                    loading="lazy"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A] via-[#0B1F3A]/35 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                    {dest.region}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold">{dest.name}</h3>
                  <p className="mt-1 text-xs text-slate-200 line-clamp-2">{dest.tagline}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37] group-hover:translate-x-1 transition-transform">
                    <span>Explore Packages</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Upcoming Trips */}
      <section className="py-16 bg-[#F4F6F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Departure Calendar (Preview)"
            title="Upcoming Scheduled Trips"
            subtitle="Check upcoming coach departures from Perundurai and submit an enquiry to reserve seats manually with our team."
          />

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {trips.map((trip) => (
              <div
                key={trip.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <StatusBadge status={trip.status} />
                    <StatusBadge status={trip.busType} />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                    {trip.packageTitle}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#B69121]">
                    Destination: {trip.destinationName}
                  </p>

                  <div className="mt-4 space-y-2 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#D4AF37]" />
                      <span>
                        {formatDateReadable(trip.departureDate)} →{' '}
                        {formatDateReadable(trip.returnDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <BusFront className="h-4 w-4 text-[#D4AF37]" />
                      <span>{trip.busName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#D4AF37]" />
                      <span>Pickup: {trip.pickupLocation}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                  <Link
                    to={`/contact?subject=${encodeURIComponent(`Trip Enquiry: ${trip.packageTitle} (${trip.departureDate})`)}`}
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
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. AC and Non-AC Bus Highlights */}
      <section className="py-16 bg-[#0B1F3A] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Ashok Leyland Tourist Coach Fleet"
            title="54-Seater AC & Non-AC Buses"
            subtitle="Choose the right 54-seat Ashok Leyland Tourist Coach for your group size, season, and budget."
            light
          />

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            {buses.map((bus) => (
              <div
                key={bus.id}
                className="overflow-hidden rounded-2xl border border-white/15 bg-white/5 backdrop-blur-sm transition-all hover:border-[#D4AF37]/60"
              >
                <div className="h-60 overflow-hidden">
                  <img
                    src={bus.imageUrl}
                    alt={bus.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#D4AF37] px-3 py-1 text-xs font-bold text-[#0B1F3A]">
                      {bus.climateType} • {bus.seatingCapacity} Seats
                    </span>
                    <span className="text-xs text-slate-300">
                      {bus.manufacturer} {bus.busType}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">{bus.name}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{bus.description}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {bus.facilities.slice(0, 4).map((fac) => (
                      <div key={fac} className="flex items-center gap-2 text-xs text-slate-200">
                        <CheckCircle2 className="h-4 w-4 text-[#D4AF37] shrink-0" />
                        <span>{fac}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-3 pt-3 border-t border-white/10">
                    <Link
                      to={`/contact?subject=${encodeURIComponent(`Private Group Coach Enquiry (${bus.climateType} 54-Seat)`)}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-[#C59B27]"
                    >
                      <Users className="h-4 w-4" />
                      <span>Enquire Private Group</span>
                    </Link>
                    <WhatsAppActionLink
                      href={buildWhatsAppUrl(
                        settings.whatsappNumber,
                        `Hello ${settings.companyName}, I would like to enquire about hiring your ${bus.manufacturer} ${bus.seatingCapacity}-seat ${bus.climateType} ${bus.busType}.`
                      )}
                      label="WhatsApp Bus Enquiry"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews (Sample Preview) */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Traveler Feedback (Sample Preview)"
            title="Customer Reviews"
            subtitle="Sample preview reviews shown for layout demonstration. Real customer reviews can be curated and published via Admin Review Management."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {approvedReviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F4F6F9] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-1 text-[#D4AF37]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    {rev.isSamplePreview && (
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 border border-slate-200">
                        Sample Preview
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed italic">
                    “{rev.comment}”
                  </p>
                </div>

                <div className="mt-5 border-t border-slate-200 pt-4 text-xs">
                  <p className="font-bold text-[#0B1F3A]">{rev.customerName}</p>
                  <p className="text-slate-500">
                    {rev.location} • {rev.destinationVisited} Tour
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Contact & WhatsApp CTA Banner */}
      <section className="py-14 bg-[#F4F6F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 rounded-2xl bg-gradient-to-r from-[#0B1F3A] to-[#173A69] p-8 sm:p-10 text-white shadow-xl md:flex-row">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Ready to Plan Your Next Group Trip?
              </h2>
              <p className="mt-2 text-sm text-slate-200">
                Reach out to {settings.companyName} in {settings.location} for fixed departures or
                54-seater private coach enquiries. No online payments—our team confirms personally.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0B1F3A] hover:bg-slate-100 transition-colors"
              >
                <Phone className="h-4 w-4 text-[#D4AF37]" />
                <span>Contact Us</span>
              </Link>
              <a
                href={generalWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#128C7E] px-5 py-3 text-sm font-bold text-white hover:bg-[#0E7367] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp Now</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <PackageDetailModal
        pkg={selectedPkg}
        destination={selectedDestination}
        onClose={() => setSelectedPkg(null)}
      />
    </div>
  );
};

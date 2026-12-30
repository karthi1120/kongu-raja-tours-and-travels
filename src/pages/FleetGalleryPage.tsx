import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BusFront,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Image as ImageIcon,
  Users,
  X,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import type { GalleryItem } from '../types/travel';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import {
  EmptyState,
  SectionHeading,
  StatusBadge,
  WhatsAppActionLink,
} from '../components/common/UIComponents';

const CATEGORIES = [
  'All',
  'Bus Photos',
  'Destination Photos',
  'Customer Travel Experiences',
] as const;

export const FleetGalleryPage: React.FC = () => {
  const { settings, buses, gallery } = useTravelData();

  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems = useMemo(() => {
    return gallery.filter((item) => {
      const catMatch = activeCategory === 'All' || item.category === activeCategory;
      const typeMatch = mediaFilter === 'all' || item.mediaType === mediaFilter;
      return catMatch && typeMatch;
    });
  }, [gallery, activeCategory, mediaFilter]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredItems.length]);

  const activeItem: GalleryItem | null =
    lightboxIndex !== null && filteredItems[lightboxIndex] ? filteredItems[lightboxIndex] : null;

  return (
    <div>
      {/* Banner */}
      <section className="kr-banner-bg py-16 text-white border-b-2 border-[#D4AF37]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#F0D77B]">
            Our Fleet &amp; Gallery
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            Ashok Leyland 54-Seat Coaches &amp; Travel Gallery
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Explore our AC &amp; Non-AC 54-seater Tourist Coaches, cabin facilities, and travel photos
            &amp; videos across South India.
          </p>
        </div>
      </section>

      {/* Fleet Specifications & Coach Cards */}
      <section className="py-14 kr-ambient-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Fleet Specifications"
            title="Ashok Leyland Tourist Coach Fleet"
            subtitle="Uniform 54-seat capacity across AC and Non-AC coaches for effortless group travel."
          />

          <div className="mb-10 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Manufacturer', value: 'Ashok Leyland' },
              { label: 'Bus Type', value: 'Tourist Coach' },
              { label: 'Seating Capacity', value: '54 Seats' },
              { label: 'Coach Variants', value: 'AC & Non-AC' },
            ].map((spec) => (
              <div
                key={spec.label}
                className="relative overflow-hidden rounded-2xl kr-glass-light p-5 text-center"
              >
                <div className="absolute top-0 left-0 right-0 h-1 kr-gold-gradient" />
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {spec.label}
                </p>
                <p className="mt-1.5 font-display text-xl font-bold text-[#0B1F3A]">{spec.value}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {buses.map((bus) => {
              const waBusUrl = buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hello ${settings.companyName}, I want to enquire about your ${bus.manufacturer} ${bus.seatingCapacity}-seat ${bus.climateType} ${bus.busType} (${bus.name}).`
              );
              return (
                <article
                  key={bus.id}
                  className="group overflow-hidden rounded-2xl kr-glass-light transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/60"
                >
                  <div className="relative h-64 overflow-hidden bg-[#0B1F3A]">
                    <img
                      src={bus.imageUrl}
                      alt={bus.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/60 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <StatusBadge status={bus.climateType} />
                      <StatusBadge status={bus.status} />
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">{bus.name}</h3>
                      <span className="text-xs font-mono text-slate-500">
                        {bus.registrationCode}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#F4F6F9] px-2.5 py-1 font-semibold text-[#0B1F3A]">
                        <BusFront className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {bus.manufacturer} {bus.busType}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#F4F6F9] px-2.5 py-1 font-semibold text-[#0B1F3A]">
                        <Users className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {bus.seatingCapacity} Seats
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 leading-relaxed">{bus.description}</p>

                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1F3A] mb-2">
                        Available Facilities
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {bus.facilities.map((fac) => (
                          <div key={fac} className="flex items-center gap-2 text-xs text-slate-700">
                            <CheckCircle2 className="h-4 w-4 text-[#D4AF37] shrink-0" />
                            <span>{fac}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                      <Link
                        to={`/reviews-contact?subject=${encodeURIComponent(`Coach Enquiry: ${bus.name} (${bus.climateType} 54-Seat)`)}`}
                        className="flex-1 inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#143258]"
                      >
                        Enquire This Coach
                      </Link>
                      <WhatsAppActionLink
                        href={waBusUrl}
                        label="WhatsApp Enquiry"
                        className="flex-1"
                      />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Cabin Interior Showcase */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-5 h-64 md:h-auto">
              <img
                src="/images/bus-interior.jpg"
                alt="Tourist coach 54-seat interior layout"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-7 flex flex-col justify-center space-y-3">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#B69121]">
                Cabin Experience
              </span>
              <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">
                54-Seat Push-Back Coach Cabin
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Designed for multi-day group journeys, our Ashok Leyland Tourist Coaches provide
                comfortable cushioned seats, wide aisle access, overhead storage racks, curtains, and
                PA microphone systems for tour leaders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Photo & Video Gallery */}
      <section className="py-14 bg-white border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Visual Showcase"
            title="Travel Photos & Videos Gallery"
            subtitle="Filter by bus photos, destination photos, and customer travel experiences. Click any card for full-screen view."
          />

          {/* Filters */}
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat);
                    setLightboxIndex(null);
                  }}
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-[#0B1F3A] text-[#D4AF37] shadow-sm'
                      : 'bg-[#F4F6F9] text-[#0B1F3A] hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold">
              {(['all', 'image', 'video'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    setMediaFilter(type);
                    setLightboxIndex(null);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 capitalize cursor-pointer ${
                    mediaFilter === type
                      ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#0B1F3A]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-[#F4F6F9]'
                  }`}
                >
                  {type === 'image' && <ImageIcon className="h-3.5 w-3.5" />}
                  {type === 'video' && <Film className="h-3.5 w-3.5" />}
                  <span>{type === 'all' ? 'All Media' : `${type}s`}</span>
                </button>
              ))}
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <EmptyState
              title="No media items in this category"
              description="Try switching back to All categories or All Media to view available gallery items."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setMediaFilter('all');
                  }}
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Show All Gallery Items
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                >
                  <div className="relative h-64 overflow-hidden bg-[#0B1F3A]">
                    <img
                      src={item.thumbnailUrl || item.url}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-transparent to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="rounded-full kr-glass-dark px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F0D77B]">
                        {item.category}
                      </span>
                      {item.mediaType === 'video' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37] px-2.5 py-1 text-[10px] font-bold uppercase text-[#0B1F3A]">
                          <Film className="h-3 w-3" /> Video
                        </span>
                      )}
                    </div>
                    <div className="absolute top-3 right-3 rounded-full bg-white/80 backdrop-blur-md border border-white/60 p-2 text-[#0B1F3A] opacity-0 transition-opacity group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 rounded-xl kr-glass-dark px-3.5 py-2.5 text-white">
                      <h3 className="font-display text-base font-bold leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-200 line-clamp-2">{item.caption}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Full-Screen Lightbox */}
      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/85 p-4 backdrop-blur-lg"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close full-screen viewer"
            className="absolute top-5 right-5 rounded-full kr-glass-dark p-2.5 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>

          {filteredItems.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + filteredItems.length) % filteredItems.length
                  )
                }
                aria-label="Previous item"
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full kr-glass-dark p-3 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredItems.length)}
                aria-label="Next item"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full kr-glass-dark p-3 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl w-full flex flex-col items-center">
            {activeItem.mediaType === 'video' &&
            (activeItem.url.endsWith('.mp4') || activeItem.url.startsWith('data:video')) ? (
              <video
                src={activeItem.url}
                controls
                autoPlay
                className="max-h-[76vh] w-auto rounded-xl shadow-2xl"
              />
            ) : (
              <img
                src={activeItem.url}
                alt={activeItem.title}
                className="max-h-[76vh] w-auto rounded-xl object-contain shadow-2xl"
              />
            )}

            <div className="mt-4 text-center text-white max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
                {activeItem.category} • {lightboxIndex + 1} / {filteredItems.length}
              </span>
              <h3 className="mt-1 font-display text-xl font-bold">{activeItem.title}</h3>
              <p className="mt-1 text-sm text-slate-300">{activeItem.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

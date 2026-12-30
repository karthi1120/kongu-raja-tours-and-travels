import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Film, Image as ImageIcon, X } from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import type { GalleryItem } from '../types/travel';
import { EmptyState } from '../components/common/UIComponents';

const CATEGORIES = [
  'All',
  'Bus Photos',
  'Destination Photos',
  'Customer Travel Experiences',
] as const;

export const GalleryPage: React.FC = () => {
  const { gallery } = useTravelData();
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
      <section className="bg-[#0B1F3A] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-[#D4AF37]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
            Travel Gallery
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            Coaches, Destinations &amp; Travel Moments
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Browse photos and videos organized by our 54-seat Ashok Leyland Tourist Coaches,
            destinations, and customer travel experiences. Click any item for full-screen view.
          </p>
        </div>
      </section>

      {/* Category & Media Filters */}
      <section className="border-b border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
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
      </section>

      {/* Grid */}
      <section className="py-12 bg-[#F4F6F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
                      <span className="rounded-full bg-[#0B1F3A]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                        {item.category}
                      </span>
                      {item.mediaType === 'video' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37] px-2.5 py-1 text-[10px] font-bold uppercase text-[#0B1F3A]">
                          <Film className="h-3 w-3" /> Video
                        </span>
                      )}
                    </div>
                    <div className="absolute top-3 right-3 rounded-full bg-white/90 p-2 text-[#0B1F3A] opacity-0 transition-opacity group-hover:opacity-100">
                      <Expand className="h-4 w-4" />
                    </div>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close full-screen viewer"
            className="absolute top-5 right-5 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25 cursor-pointer"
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
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25 cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxIndex((lightboxIndex + 1) % filteredItems.length)}
                aria-label="Next item"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 p-3 text-white hover:bg-white/25 cursor-pointer"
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

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, MapPin, RotateCcw, Search } from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import type { BusTypeOption, TourPackage } from '../types/travel';
import { EmptyState, LoadingState } from '../components/common/UIComponents';
import { PackageCard } from '../components/packages/PackageCard';
import { PackageDetailModal } from '../components/packages/PackageDetailModal';

export const PackagesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialDest = searchParams.get('destination') || 'All';

  const { packages, destinations, isHydrated } = useTravelData();

  const [searchTerm, setSearchTerm] = useState('');
  const [destinationFilter, setDestinationFilter] = useState(initialDest);
  const [durationFilter, setDurationFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [busTypeFilter, setBusTypeFilter] = useState('All');
  const [selectedPkg, setSelectedPkg] = useState<TourPackage | null>(null);

  const destinationNames = useMemo(() => {
    const names = new Set<string>(destinations.map((d) => d.name));
    packages.forEach((p) => names.add(p.destinationName));
    return ['All', ...Array.from(names)];
  }, [destinations, packages]);

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const matchesSearch =
        !searchTerm.trim() ||
        pkg.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.destinationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        pkg.highlights.some((h) => h.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesDest =
        destinationFilter === 'All' ||
        pkg.destinationName.toLowerCase() === destinationFilter.toLowerCase();

      const matchesDuration =
        durationFilter === 'All' ||
        (durationFilter === '2' && pkg.durationDays <= 2) ||
        (durationFilter === '3+' && pkg.durationDays >= 3);

      const price = pkg.samplePricePerPerson ?? 0;
      const matchesPrice =
        priceFilter === 'All' ||
        (priceFilter === 'under-3500' && price > 0 && price < 3500) ||
        (priceFilter === '3500-4500' && price >= 3500 && price <= 4500) ||
        (priceFilter === 'above-4500' && price > 4500);

      const matchesDate = !dateFilter || pkg.departureDate >= dateFilter;

      return (
        matchesSearch &&
        matchesDest &&
        matchesDuration &&
        matchesPrice &&
        matchesDate
      );
    });
  }, [
    packages,
    searchTerm,
    destinationFilter,
    durationFilter,
    priceFilter,
    dateFilter,
  ]);

  const selectedBusType: BusTypeOption | undefined =
    busTypeFilter === 'All' ? undefined : (busTypeFilter as BusTypeOption);

  const resetFilters = () => {
    setSearchTerm('');
    setDestinationFilter('All');
    setDurationFilter('All');
    setPriceFilter('All');
    setDateFilter('');
    setBusTypeFilter('All');
  };

  const selectedDestinationObj = selectedPkg
    ? destinations.find(
        (d) =>
          d.id === selectedPkg.destinationId ||
          d.name.toLowerCase() === selectedPkg.destinationName.toLowerCase()
      )
    : undefined;

  return (
    <div>
      {/* Header Banner */}
      <section className="kr-banner-bg py-16 text-white border-b-2 border-[#D4AF37]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#F0D77B]">
            Tour Packages &amp; Destinations (Sample Preview)
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            Tour Packages &amp; Destinations
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Covering Ooty, Kodaikanal, Valparai, Munnar, Mysore, and Rameswaram with 54-seat Ashok
            Leyland AC &amp; Non-AC Tourist Coaches. Prices shown are sample preview estimates—submit
            an enquiry for final group or individual quotes.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="sticky top-[104px] z-20 border-b border-white/70 bg-white/80 backdrop-blur-xl py-5 shadow-[0_8px_24px_-12px_rgba(11,31,58,0.16)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#0B1F3A]">
              <Filter className="h-4 w-4 text-[#D4AF37]" />
              <span>Filter Packages</span>
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] hover:text-[#B69121] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search package..."
                aria-label="Search packages"
                className="w-full rounded-lg border border-slate-300 bg-[#F4F6F9] py-2 pl-9 pr-3 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
              />
            </div>

            {/* Destination */}
            <select
              value={destinationFilter}
              onChange={(e) => setDestinationFilter(e.target.value)}
              aria-label="Filter by destination"
              className="w-full rounded-lg border border-slate-300 bg-[#F4F6F9] px-3 py-2 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            >
              {destinationNames.map((name) => (
                <option key={name} value={name}>
                  {name === 'All' ? 'All Destinations' : name}
                </option>
              ))}
            </select>

            {/* Duration */}
            <select
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
              aria-label="Filter by duration"
              className="w-full rounded-lg border border-slate-300 bg-[#F4F6F9] px-3 py-2 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            >
              <option value="All">All Durations</option>
              <option value="2">2 Days / 1 Night</option>
              <option value="3+">3+ Days / 2+ Nights</option>
            </select>

            {/* Price */}
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              aria-label="Filter by sample price"
              className="w-full rounded-lg border border-slate-300 bg-[#F4F6F9] px-3 py-2 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            >
              <option value="All">All Sample Prices</option>
              <option value="under-3500">Under ₹3,500</option>
              <option value="3500-4500">₹3,500 – ₹4,500</option>
              <option value="above-4500">Above ₹4,500</option>
            </select>

            {/* Travel Date */}
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by travel date from"
              className="w-full rounded-lg border border-slate-300 bg-[#F4F6F9] px-3 py-2 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            />

            {/* Bus Type */}
            <select
              value={busTypeFilter}
              onChange={(e) => setBusTypeFilter(e.target.value)}
              aria-label="Filter by bus type"
              className="w-full rounded-lg border border-slate-300 bg-[#F4F6F9] px-3 py-2 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            >
              <option value="All">All Bus Types (AC / Non-AC)</option>
              <option value="AC">AC Tourist Coach</option>
              <option value="Non-AC">Non-AC Tourist Coach</option>
            </select>
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-12 kr-ambient-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {!isHydrated ? (
            <LoadingState label="Loading tour packages..." />
          ) : filteredPackages.length === 0 ? (
            <EmptyState
              title="No matching tour packages"
              description="Try clearing or adjusting your destination, duration, price, date, or bus type filters."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#143258] cursor-pointer"
                >
                  Show All Packages
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredPackages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  selectedBusType={selectedBusType}
                  onViewDetails={setSelectedPkg}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Destination Info & Attractions Reference Section */}
      <section className="py-14 bg-white border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] mb-2">
            Destination Guides &amp; Tourist Attractions
          </h2>
          <p className="text-sm text-slate-600 mb-8">
            Click any destination pill to filter packages or explore key attractions covered on our
            tours.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinations.map((dest) => (
              <div
                key={dest.id}
                className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F7F8FB] p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/70 hover:bg-white kr-card-elevated"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <h3 className="font-display text-xl font-bold text-[#0B1F3A] flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-[#D4AF37]" />
                      <span>{dest.name}</span>
                    </h3>
                    <span className="rounded-full bg-[#FDF8E8] border border-[#D4AF37]/30 px-2.5 py-0.5 text-[11px] font-semibold text-[#9A7414]">
                      {dest.bestTimeToVisit}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-3">{dest.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {dest.attractions.map((attr) => (
                      <span
                        key={attr}
                        className="rounded-lg bg-white border border-slate-200/90 px-2.5 py-1 text-[11px] font-medium text-[#0B1F3A]"
                      >
                        {attr}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDestinationFilter(dest.name);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mt-4 text-left text-xs font-bold text-[#9A7414] hover:text-[#0B1F3A] hover:underline cursor-pointer"
                >
                  Filter packages for {dest.name} →
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PackageDetailModal
        pkg={selectedPkg}
        destination={selectedDestinationObj}
        selectedBusType={selectedBusType}
        onClose={() => setSelectedPkg(null)}
      />
    </div>
  );
};

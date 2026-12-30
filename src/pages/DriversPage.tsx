import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  BusFront,
  Languages,
  Route,
  Search,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import {
  EmptyState,
  SectionHeading,
  StatusBadge,
} from '../components/common/UIComponents';

export const DriversPage: React.FC = () => {
  const { drivers } = useTravelData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Available' | 'On Trip' | 'Off Duty'>(
    'All'
  );

  const filteredDrivers = useMemo(() => {
    return drivers.filter((drv) => {
      const sMatch =
        !search.trim() ||
        drv.name.toLowerCase().includes(search.toLowerCase()) ||
        drv.routeSpecialty.toLowerCase().includes(search.toLowerCase()) ||
        drv.assignedBusName.toLowerCase().includes(search.toLowerCase()) ||
        drv.languages.toLowerCase().includes(search.toLowerCase());
      const stMatch = statusFilter === 'All' || drv.status === statusFilter;
      return sMatch && stMatch;
    });
  }, [drivers, search, statusFilter]);

  return (
    <div>
      {/* Banner */}
      <section className="kr-banner-bg py-16 text-white border-b-2 border-[#D4AF37]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#F0D77B]">
            Coach Crew &amp; Safety
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            Driver Details &amp; Crew Profiles
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Meet our experienced tourist coach drivers assigned to our 54-seat Ashok Leyland AC and
            Non-AC buses across hill-ghat and highway routes.
          </p>
        </div>
      </section>

      {/* Drivers List */}
      <section className="py-14 kr-ambient-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Coach Crew & Safety"
            title="Verified Driver Directory"
            subtitle="Each driver profile includes assigned coach details, license category, route specialty, and spoken languages."
          />

          {/* Search & Status Filter */}
          <div className="mb-8 flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto rounded-2xl kr-glass-light p-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search driver by name, route, coach, or language..."
                className="w-full rounded-xl border border-slate-300 bg-white/85 py-2.5 pl-9 pr-3 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | 'Available' | 'On Trip' | 'Off Duty')
              }
              className="rounded-xl border border-slate-300 bg-white/85 px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
            >
              <option value="All">All Driver Statuses</option>
              <option value="Available">Available</option>
              <option value="On Trip">On Trip</option>
              <option value="Off Duty">Off Duty</option>
            </select>
          </div>

          {filteredDrivers.length === 0 ? (
            <EmptyState
              title="No matching driver profiles"
              description="Try clearing the search query or selecting All Driver Statuses."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('All');
                  }}
                  className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Show All Drivers
                </button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredDrivers.map((drv) => (
                <div
                  key={drv.id}
                  className="relative overflow-hidden rounded-2xl kr-glass-light p-6 space-y-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]/70"
                >
                  <div className="absolute top-0 left-0 right-0 h-1 kr-gold-gradient" />
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#153663] text-[#D4AF37] shadow-sm">
                        <UserCheck className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                            {drv.name}
                          </h3>
                          {drv.isSamplePreview && (
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 border border-slate-200">
                              Sample Preview
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#9A7414]">{drv.role}</p>
                      </div>
                    </div>
                    <StatusBadge status={drv.status} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 pt-2">
                    <div className="flex items-start gap-2 rounded-xl bg-white/90 p-3 border border-slate-200/80">
                      <BusFront className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-semibold">
                          Assigned Coach
                        </p>
                        <p className="font-semibold text-[#0B1F3A]">{drv.assignedBusName}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-xl bg-white/90 p-3 border border-slate-200/80">
                      <BadgeCheck className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-semibold">
                          License Category
                        </p>
                        <p className="font-semibold text-[#0B1F3A]">{drv.licenseType}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-xl bg-white/90 p-3 border border-slate-200/80">
                      <Route className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-semibold">
                          Route Specialty
                        </p>
                        <p className="font-semibold text-[#0B1F3A]">{drv.routeSpecialty}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-xl bg-white/90 p-3 border border-slate-200/80">
                      <Languages className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] uppercase text-slate-400 font-semibold">
                          Languages
                        </p>
                        <p className="font-semibold text-[#0B1F3A]">{drv.languages}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 flex items-start gap-3 rounded-2xl border border-[#D4AF37]/40 kr-banner-bg p-5 text-white text-xs sm:text-sm shadow-lg">
            <ShieldCheck className="h-6 w-6 text-[#D4AF37] shrink-0 mt-0.5" />
            <p className="text-slate-200">
              All coach operations prioritize highway &amp; hill-ghat safety protocols, first-aid
              readiness, and clear coordination with group leaders before departure from Perundurai.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

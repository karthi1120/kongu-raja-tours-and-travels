import React from 'react';
import { Link } from 'react-router-dom';
import {
  BusFront,
  CheckCircle2,
  Compass,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import { VERIFIED_COMPANY_FACTS } from '../data/companyFacts';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { SectionHeading, StatusBadge, WhatsAppActionLink } from '../components/common/UIComponents';

export const AboutFleetPage: React.FC = () => {
  const { settings, buses } = useTravelData();

  return (
    <div>
      {/* Page Banner */}
      <section className="bg-[#0B1F3A] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-[#D4AF37]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
            About Us &amp; Our Fleet
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            {settings.companyName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Located in {VERIFIED_COMPANY_FACTS.cityState} — Dedicated 54-seat Ashok Leyland Tourist
            Coaches (AC &amp; Non-AC) built for safe, cohesive group travel.
          </p>
        </div>
      </section>

      {/* Company Intro & History */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                Who We Are &amp; Our Journey in Perundurai
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                <strong>{settings.companyName}</strong> operates out of{' '}
                <strong>{VERIFIED_COMPANY_FACTS.cityState}</strong>, serving families, pilgrim
                groups, educational institutions, and corporate teams across the Kongu region and
                Tamil Nadu.
              </p>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                Instead of impersonal automated ticket portals, we focus on direct, personal
                enquiry coordination—helping every group select the right 54-seater Ashok Leyland
                Tourist Coach, plan practical itineraries, and confirm every detail transparently via
                phone or WhatsApp.
              </p>
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl bg-[#F4F6F9] p-4 border border-slate-200">
                  <p className="text-xs uppercase tracking-wider text-slate-500">Manufacturer</p>
                  <p className="font-display text-lg font-bold text-[#0B1F3A]">
                    {VERIFIED_COMPANY_FACTS.fleet.manufacturer}
                  </p>
                </div>
                <div className="rounded-xl bg-[#F4F6F9] p-4 border border-slate-200">
                  <p className="text-xs uppercase tracking-wider text-slate-500">Coach Capacity</p>
                  <p className="font-display text-lg font-bold text-[#0B1F3A]">
                    {VERIFIED_COMPANY_FACTS.fleet.seatingCapacity} Seats (AC &amp; Non-AC)
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <img
                src="/images/bus-ac-coach.jpg"
                alt="Ashok Leyland AC Tourist Coach"
                className="h-56 w-full rounded-2xl object-cover shadow-md"
              />
              <img
                src="/images/bus-nonac-coach.jpg"
                alt="Ashok Leyland Non-AC Tourist Coach"
                className="h-56 w-full rounded-2xl object-cover shadow-md mt-6"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-14 bg-[#F4F6F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37] mb-4">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">Our Mission</h3>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                To deliver clean, reliable, and well-maintained 54-seat Ashok Leyland Tourist Coach
                travel from Perundurai with honest pricing, punctual schedules, and attentive human
                coordination from first enquiry to safe return.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#D4AF37] text-[#0B1F3A] mb-4">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">Our Vision</h3>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                To be the trusted first choice in Perundurai and the Kongu belt for organized hill
                station, heritage, and pilgrimage group tours where safety, comfort, and clarity
                always come first.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Travel Services + Safety & Comfort */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Offer"
            title="Travel Services & Passenger Care"
            subtitle="Thoughtfully coordinated coach travel tailored for both scheduled group packages and private charters."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              {
                icon: MapPin,
                title: 'Fixed Departure Tour Packages',
                desc: 'Planned 2-day and 3-day coach tours to Ooty, Kodaikanal, Valparai, Munnar, Mysore, and Rameswaram.',
              },
              {
                icon: Users,
                title: 'Private Group Coach Charters',
                desc: 'Dedicated 54-seat AC or Non-AC tourist coaches for weddings, college industrial visits, family reunions, and corporate outings.',
              },
              {
                icon: HeartHandshake,
                title: 'Personal Enquiry Support',
                desc: 'Direct itinerary guidance, pickup planning around Perundurai, and transparent manual confirmation by phone or WhatsApp.',
              },
            ].map((srv) => (
              <div
                key={srv.title}
                className="rounded-2xl border border-slate-200 bg-[#F4F6F9] p-6 transition-all hover:border-[#D4AF37]"
              >
                <srv.icon className="h-8 w-8 text-[#D4AF37] mb-3" />
                <h3 className="font-display text-xl font-bold text-[#0B1F3A]">{srv.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{srv.desc}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#0B1F3A] p-8 text-white">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Safety First',
                  desc: 'Regular coach inspections, first-aid kits, fire extinguishers, and experienced ghat-route driving discipline.',
                },
                {
                  icon: Sparkles,
                  title: 'Cleanliness & Comfort',
                  desc: 'Sanitized seating, neat curtains, spacious 54-seat coach layout, and reliable luggage compartments.',
                },
                {
                  icon: HeartHandshake,
                  title: 'Customer Satisfaction',
                  desc: 'Clear communication before, during, and after the journey with zero hidden online checkout fees.',
                },
              ].map((pillar) => (
                <div key={pillar.title} className="flex items-start gap-3">
                  <pillar.icon className="h-6 w-6 text-[#D4AF37] shrink-0 mt-1" />
                  <div>
                    <h4 className="font-display text-lg font-bold">{pillar.title}</h4>
                    <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Our Fleet Details */}
      <section className="py-16 bg-[#F4F6F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Fleet Specifications"
            title="Ashok Leyland 54-Seat Tourist Coaches"
            subtitle="Explore our AC and Non-AC Tourist Coaches along with interior facilities."
          />

          {/* Core Fleet Spec Table Banner */}
          <div className="mb-10 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Manufacturer', value: 'Ashok Leyland' },
              { label: 'Bus Type', value: 'Tourist Coach' },
              { label: 'Seating Capacity', value: '54 Seats' },
              { label: 'Coach Variants', value: 'AC & Non-AC' },
            ].map((spec) => (
              <div
                key={spec.label}
                className="rounded-xl border border-[#D4AF37]/40 bg-white p-4 text-center shadow-sm"
              >
                <p className="text-xs uppercase tracking-wider text-slate-500">{spec.label}</p>
                <p className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">{spec.value}</p>
              </div>
            ))}
          </div>

          {/* Bus Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {buses.map((bus) => {
              const waBusUrl = buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hello ${settings.companyName}, I want to enquire about your ${bus.manufacturer} ${bus.seatingCapacity}-seat ${bus.climateType} ${bus.busType} (${bus.name}).`
              );
              return (
                <article
                  key={bus.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="relative h-64 bg-[#0B1F3A]">
                    <img
                      src={bus.imageUrl}
                      alt={bus.name}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <StatusBadge status={bus.climateType} />
                      <StatusBadge status={bus.status} />
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">{bus.name}</h3>
                      <span className="text-xs font-mono text-slate-500">{bus.registrationCode}</span>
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
                        to={`/contact?subject=${encodeURIComponent(`Coach Enquiry: ${bus.name} (${bus.climateType} 54-Seat)`)}`}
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

          {/* Interior Showcase */}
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
              <div>
                <Link
                  to="/gallery"
                  className="inline-flex items-center rounded-lg border border-[#0B1F3A]/20 px-4 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#D4AF37] hover:bg-[#F4F6F9]"
                >
                  View More Fleet Photos in Gallery
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

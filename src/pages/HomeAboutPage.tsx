import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BusFront,
  Compass,
  HeartHandshake,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import { VERIFIED_COMPANY_FACTS } from '../data/companyFacts';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { SectionHeading, WhatsAppActionLink } from '../components/common/UIComponents';

export const HomeAboutPage: React.FC = () => {
  const { settings } = useTravelData();

  const generalWhatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I would like to enquire about tour packages or hiring a 54-seat Ashok Leyland Tourist Coach.`
  );

  return (
    <div>
      {/* 1. Home Hero Banner */}
      <section className="relative overflow-hidden kr-banner-bg text-white">
        <div className="absolute inset-0">
          <img
            src="/images/hero-banner.jpg"
            alt="Kongu Raja Tours and Travels Tourist Coach on scenic hill highway"
            className="h-full w-full object-cover opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071426]/95 via-[#0B1F3A]/80 to-[#0B1F3A]/45" />
          <div className="absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-[#D4AF37]/15 blur-3xl pointer-events-none" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:px-8">
          <div className="max-w-2xl animate-fade-in-up">
            <span className="inline-flex items-center gap-2 rounded-full kr-glass-gold px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#F7E396] shadow-sm">
              <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
              <span>{VERIFIED_COMPANY_FACTS.cityState}</span>
            </span>

            <h1 className="mt-5 font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.12] tracking-tight text-white">
              Travel Together in Comfort with{' '}
              <span className="bg-gradient-to-r from-[#F7E396] via-[#D4AF37] to-[#E6C453] bg-clip-text text-transparent">
                {settings.companyName}
              </span>
            </h1>

            <p className="mt-5 text-base sm:text-lg leading-relaxed text-slate-200">
              Based in <strong>{VERIFIED_COMPANY_FACTS.cityState}</strong>, we specialize in
              organized fixed departure tours and private group coach travel across South India
              with personal phone and WhatsApp coordination.
            </p>

            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/packages"
                className="inline-flex items-center gap-2 rounded-xl kr-gold-gradient px-6 py-3.5 text-sm font-bold text-[#0B1F3A] shadow-lg transition-all hover:brightness-105 hover:-translate-y-0.5"
              >
                <span>Explore Tour Packages</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/fleet-gallery"
                className="inline-flex items-center gap-2 rounded-xl kr-glass-dark px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/20 hover:border-[#D4AF37]/60"
              >
                <span>View Our Fleet &amp; Gallery</span>
              </Link>
              <WhatsAppActionLink
                href={generalWhatsappUrl}
                label="WhatsApp Enquiry"
                size="md"
                className="rounded-xl px-5 py-3.5"
              />
            </div>
          </div>

          {/* Highlight Metrics Bar */}
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { title: '54-Seat Coaches', detail: 'Ashok Leyland Tourist Fleet' },
              { title: 'AC & Non-AC', detail: 'Comfortable Group Variants' },
              { title: '6+ Scenic Routes', detail: 'Hills, Heritage & Pilgrimage' },
              { title: 'Direct Care', detail: 'Personal Phone & WhatsApp Support' },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl kr-glass-dark px-4 py-4 transition-all hover:-translate-y-0.5 hover:border-[#D4AF37]/60"
              >
                <p className="font-display text-base sm:text-lg font-bold text-[#F7E396]">
                  {item.title}
                </p>
                <p className="text-xs text-slate-200 mt-0.5">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. About Us & Company Introduction */}
      <section className="py-18 py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#FDF8E8] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#9A7414]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                About Us • {VERIFIED_COMPANY_FACTS.cityState}
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B1F3A] leading-tight">
                Who We Are &amp; Our Journey in Perundurai
              </h2>
              <p className="text-slate-600 leading-relaxed">
                <strong>{settings.companyName}</strong> operates out of{' '}
                <strong>{VERIFIED_COMPANY_FACTS.cityState}</strong>, serving families, pilgrim
                groups, educational institutions, and corporate teams across the Kongu region and
                Tamil Nadu.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Instead of impersonal automated ticket portals, we focus on direct, personal
                enquiry coordination—helping every group plan practical itineraries, select the
                right 54-seater Ashok Leyland Tourist Coach, and confirm every detail transparently
                via phone or WhatsApp.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-[#F7F8FB] p-4 transition-all hover:border-[#D4AF37]/60 hover:bg-[#FDF8E8]/40">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37]">
                    <BusFront className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-[#0B1F3A]">
                      54-Seat Ashok Leyland Coaches
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      Available in both AC and Non-AC Tourist Coach configurations.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/80 bg-[#F7F8FB] p-4 transition-all hover:border-[#D4AF37]/60 hover:bg-[#FDF8E8]/40">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-[#0B1F3A]">
                      Transparent Enquiry Process
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">
                      No online payment pressure—enquire and confirm directly with our office.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border-2 border-[#D4AF37]/50 shadow-2xl bg-[#0B1F3A]">
                <img
                  src="/images/hero-banner.jpg"
                  alt="Kongu Raja Tours and Travels coach journey"
                  className="h-80 w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/90 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl kr-glass-dark p-5 text-white">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#F0D77B]">
                    {VERIFIED_COMPANY_FACTS.cityState}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-100 leading-relaxed">
                    Dedicated group travel coordination from Perundurai with manual owner
                    confirmation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mission & Vision */}
      <section className="py-16 kr-ambient-surface border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Purpose"
            title="Mission & Vision"
            subtitle="Committed to dependable group journeys with clear communication at every step."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="relative overflow-hidden rounded-2xl kr-glass-light p-7 transition-all duration-300 hover:-translate-y-1">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0B1F3A] to-[#1D4E89]" />
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#153663] text-[#D4AF37] shadow-md mb-4">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">Our Mission</h3>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                To deliver clean, reliable, and well-maintained 54-seat Ashok Leyland Tourist Coach
                travel from Perundurai with honest pricing, punctual schedules, and attentive human
                coordination from first enquiry to safe return.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-2xl kr-glass-light p-7 transition-all duration-300 hover:-translate-y-1">
              <div className="absolute top-0 left-0 right-0 h-1.5 kr-gold-gradient" />
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl kr-gold-gradient text-[#0B1F3A] shadow-md mb-4">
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

      {/* 4. Travel Services & Passenger Care */}
      <section className="py-16 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="What We Offer"
            title="Our Travel Services & Passenger Care"
            subtitle="Tailored group travel coordination focused on safety, cleanliness, and customer satisfaction."
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {[
              {
                icon: MapPin,
                title: 'Fixed Departure Group Tours',
                desc: 'Scheduled 2-day and 3-day coach tours connecting Perundurai with popular hill stations, heritage cities, and coastal temples.',
              },
              {
                icon: Users,
                title: 'Private Group Coach Charters',
                desc: 'Dedicated 54-seat AC or Non-AC tourist coaches for family events, college excursions, temple trips, and corporate outings.',
              },
              {
                icon: HeartHandshake,
                title: 'Personal Enquiry Coordination',
                desc: 'Direct itinerary guidance, pickup planning around Perundurai, and transparent manual confirmation via phone or WhatsApp.',
              },
            ].map((srv) => (
              <div
                key={srv.title}
                className="group rounded-2xl border border-slate-200/80 bg-[#F7F8FB] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37] hover:bg-white kr-card-elevated"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37] mb-4 transition-transform group-hover:scale-105">
                  <srv.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#0B1F3A]">{srv.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{srv.desc}</p>
              </div>
            ))}
          </div>

          <div className="relative overflow-hidden rounded-3xl kr-banner-bg p-8 sm:p-10 text-white shadow-xl border border-[#D4AF37]/30">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Safety First',
                  desc: 'Regular coach inspections, first-aid kits, fire extinguishers, and disciplined ghat-route driving.',
                },
                {
                  icon: Sparkles,
                  title: 'Cleanliness & Comfort',
                  desc: 'Sanitized seating, neat curtains, spacious 54-seat coach layout, and generous luggage bays.',
                },
                {
                  icon: MessageCircle,
                  title: 'Customer Satisfaction',
                  desc: 'Clear communication before, during, and after the journey with zero hidden checkout fees.',
                },
              ].map((pillar) => (
                <div
                  key={pillar.title}
                  className="flex items-start gap-3.5 rounded-2xl kr-glass-dark p-4 transition-colors hover:border-[#D4AF37]/50"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl kr-glass-gold text-[#F0D77B]">
                    <pillar.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-display text-lg font-bold text-white">{pillar.title}</h4>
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
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BusFront,
  Calendar,
  CheckCircle2,
  Info,
  MessageCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import type { BusTypeOption } from '../types/travel';
import { buildWhatsAppUrl, calculateDurationFromDates } from '../utils/whatsapp';
import { Button, ErrorAlert } from '../components/common/UIComponents';

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'private' ? 'private' : 'fixed';
  const preselectedPkgId = searchParams.get('packageId') || '';
  const preselectedBus = searchParams.get('busType') === 'Non-AC' ? 'Non-AC' : 'AC';

  const { packages, settings, submitFixedEnquiry, submitPrivateEnquiry } = useTravelData();

  const [activeTab, setActiveTab] = useState<'fixed' | 'private'>(initialTab);
  const [submitting, setSubmitting] = useState(false);

  // Fixed Departure Form State
  const [fdName, setFdName] = useState('');
  const [fdMobile, setFdMobile] = useState('');
  const [fdEmail, setFdEmail] = useState('');
  const [fdPackageId, setFdPackageId] = useState(preselectedPkgId || packages[0]?.id || '');
  const [fdTravelDate, setFdTravelDate] = useState('');
  const [fdAdults, setFdAdults] = useState(2);
  const [fdChildren, setFdChildren] = useState(0);
  const [fdBusPref, setFdBusPref] = useState<BusTypeOption>(preselectedBus);
  const [fdNotes, setFdNotes] = useState('');
  const [fdError, setFdError] = useState('');
  const [fdConfirmation, setFdConfirmation] = useState<{
    id: string;
    summary: string;
  } | null>(null);

  // Private Group Form State
  const [pgName, setPgName] = useState('');
  const [pgMobile, setPgMobile] = useState('');
  const [pgEmail, setPgEmail] = useState('');
  const [pgStart, setPgStart] = useState('Perundurai, Tamil Nadu');
  const [pgDestination, setPgDestination] = useState('');
  const [pgJourneyDate, setPgJourneyDate] = useState('');
  const [pgReturnDate, setPgReturnDate] = useState('');
  const [pgPassengers, setPgPassengers] = useState(50);
  const [pgBusPref, setPgBusPref] = useState<BusTypeOption>(preselectedBus);
  const [pgDuration, setPgDuration] = useState('2 Days / 1 Night');
  const [pgFoodAccom, setPgFoodAccom] = useState('');
  const [pgRequests, setPgRequests] = useState('');
  const [pgError, setPgError] = useState('');
  const [pgConfirmation, setPgConfirmation] = useState<{
    id: string;
    summary: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedPkgId) {
      const matched = packages.find((p) => p.id === preselectedPkgId);
      if (matched) {
        setFdPackageId(matched.id);
        setFdTravelDate(matched.departureDate);
        setFdBusPref(matched.busType);
      }
    }
  }, [preselectedPkgId, packages]);

  const handleFixedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFdError('');

    const digits = fdMobile.replace(/\D/g, '');
    if (!fdName.trim() || digits.length < 10 || !fdEmail.trim() || !fdPackageId || !fdTravelDate) {
      setFdError(
        'Please complete all required fields (Name, 10-digit Mobile, Email, Tour Package, and Travel Date).'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fdEmail.trim())) {
      setFdError('Please enter a valid email address.');
      return;
    }

    if (fdAdults < 1) {
      setFdError('At least 1 adult passenger is required.');
      return;
    }

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 350));

    const chosenPkg = packages.find((p) => p.id === fdPackageId);
    const created = await submitFixedEnquiry({
      customerName: fdName.trim(),
      mobileNumber: digits,
      email: fdEmail.trim(),
      packageId: fdPackageId,
      packageTitle: chosenPkg?.title || 'Selected Package',
      travelDate: fdTravelDate,
      adults: fdAdults,
      children: fdChildren,
      busPreference: fdBusPref,
      additionalRequirements: fdNotes.trim(),
    });

    setSubmitting(false);
    setFdConfirmation({
      id: created.id,
      summary: `Fixed Departure Enquiry for ${created.packageTitle} on ${created.travelDate} (${created.adults} Adults, ${created.children} Children, ${created.busPreference} Coach).`,
    });

    setFdName('');
    setFdMobile('');
    setFdEmail('');
    setFdNotes('');
  };

  const handlePrivateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPgError('');

    const digits = pgMobile.replace(/\D/g, '');
    if (
      !pgName.trim() ||
      digits.length < 10 ||
      !pgEmail.trim() ||
      !pgStart.trim() ||
      !pgDestination.trim() ||
      !pgJourneyDate ||
      !pgReturnDate
    ) {
      setPgError('Please fill in all required private group tour fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pgEmail.trim())) {
      setPgError('Please enter a valid email address.');
      return;
    }

    if (pgReturnDate < pgJourneyDate) {
      setPgError('Return date cannot be earlier than the journey date.');
      return;
    }

    if (pgPassengers < 1 || pgPassengers > 54) {
      setPgError('Our Ashok Leyland Tourist Coach seats up to 54 passengers per bus (1–54).');
      return;
    }

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 350));

    const created = await submitPrivateEnquiry({
      customerName: pgName.trim(),
      mobileNumber: digits,
      email: pgEmail.trim(),
      startingLocation: pgStart.trim(),
      destination: pgDestination.trim(),
      journeyDate: pgJourneyDate,
      returnDate: pgReturnDate,
      passengerCount: pgPassengers,
      busPreference: pgBusPref,
      tourDuration: pgDuration.trim(),
      foodAndAccommodation: pgFoodAccom.trim(),
      additionalRequests: pgRequests.trim(),
    });

    setSubmitting(false);
    setPgConfirmation({
      id: created.id,
      summary: `Private Group Enquiry from ${created.startingLocation} to ${created.destination} (${created.journeyDate} to ${created.returnDate}, ${created.passengerCount} Passengers, ${created.busPreference} Coach).`,
    });

    setPgName('');
    setPgMobile('');
    setPgEmail('');
    setPgDestination('');
    setPgFoodAccom('');
    setPgRequests('');
  };

  return (
    <div>
      {/* Banner */}
      <section className="bg-[#0B1F3A] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-[#D4AF37]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
            Tour Booking Enquiry
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            Submit a Tour or Coach Enquiry
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Choose between our <strong>Fixed Departure Tour Enquiry</strong> or{' '}
            <strong>Private Group Tour Enquiry</strong> for 54-seat Ashok Leyland Coaches.
          </p>
        </div>
      </section>

      <section className="py-12 bg-[#F4F6F9]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Strict Enquiry-Only Disclaimer Banner */}
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-[#D4AF37]/60 bg-white p-5 shadow-sm">
            <ShieldCheck className="h-6 w-6 text-[#D4AF37] shrink-0 mt-0.5" />
            <div className="text-sm text-[#0B1F3A]">
              <p className="font-bold">Enquiry-Based System Only (No Online Payment or Seat Selection)</p>
              <p className="mt-1 text-slate-600 text-xs sm:text-sm">
                This portal does not process online ticket purchases, card/UPI payments, or
                automatic confirmations. Once you submit your enquiry below,{' '}
                <strong>{settings.companyName}</strong> will contact you personally by phone or
                WhatsApp to verify availability and confirm manually.
              </p>
            </div>
          </div>

          {/* Form Switcher Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
            <button
              type="button"
              onClick={() => setActiveTab('fixed')}
              className={`flex items-center justify-center gap-2.5 rounded-xl border p-4 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'fixed'
                  ? 'border-[#0B1F3A] bg-[#0B1F3A] text-[#D4AF37] shadow-md'
                  : 'border-slate-200 bg-white text-[#0B1F3A] hover:border-[#D4AF37]'
              }`}
            >
              <Calendar className="h-5 w-5" />
              <span>Fixed Departure Tour Enquiry</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('private')}
              className={`flex items-center justify-center gap-2.5 rounded-xl border p-4 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'private'
                  ? 'border-[#0B1F3A] bg-[#0B1F3A] text-[#D4AF37] shadow-md'
                  : 'border-slate-200 bg-white text-[#0B1F3A] hover:border-[#D4AF37]'
              }`}
            >
              <Users className="h-5 w-5" />
              <span>Private Group Tour Enquiry</span>
            </button>
          </div>

          {/* FORM 1: Fixed Departure Tour Enquiry */}
          {activeTab === 'fixed' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm animate-fade-in-up">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                    Fixed Departure Tour Enquiry
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Enquire for scheduled departures to Ooty, Kodaikanal, Valparai, Munnar, Mysore,
                    or Rameswaram.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F6F9] px-3 py-1 text-xs font-semibold text-[#0B1F3A]">
                  <BusFront className="h-4 w-4 text-[#D4AF37]" /> 54-Seat Tourist Coach
                </span>
              </div>

              {fdConfirmation && (
                <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <p className="font-bold text-base">
                        Enquiry Submitted Successfully! (Ref: {fdConfirmation.id})
                      </p>
                      <p className="text-xs sm:text-sm">{fdConfirmation.summary}</p>
                      <p className="text-xs text-emerald-800">
                        This is an enquiry submission—not an automatic ticket confirmation. Our
                        Perundurai office will call or message you on WhatsApp to confirm manually.
                      </p>
                      <a
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          `Hello ${settings.companyName}, I just submitted Fixed Departure Enquiry ${fdConfirmation.id}. ${fdConfirmation.summary}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#128C7E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E7367]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Share Enquiry Reference on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {fdError && (
                <div className="mb-5">
                  <ErrorAlert message={fdError} onDismiss={() => setFdError('')} />
                </div>
              )}

              <form onSubmit={handleFixedSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      value={fdName}
                      onChange={(e) => setFdName(e.target.value)}
                      placeholder="Full name"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={fdMobile}
                      onChange={(e) => setFdMobile(e.target.value)}
                      placeholder="10-digit mobile"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={fdEmail}
                      onChange={(e) => setFdEmail(e.target.value)}
                      placeholder="email@example.com"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Tour Package *
                    </label>
                    <select
                      value={fdPackageId}
                      onChange={(e) => setFdPackageId(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    >
                      {packages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.destinationName} • {p.durationLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Preferred Travel Date *
                    </label>
                    <input
                      type="date"
                      value={fdTravelDate}
                      onChange={(e) => setFdTravelDate(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Number of Adults *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={54}
                      value={fdAdults}
                      onChange={(e) => setFdAdults(Number(e.target.value))}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Number of Children
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={54}
                      value={fdChildren}
                      onChange={(e) => setFdChildren(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      AC or Non-AC Preference *
                    </label>
                    <select
                      value={fdBusPref}
                      onChange={(e) => setFdBusPref(e.target.value as BusTypeOption)}
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    >
                      <option value="AC">AC Tourist Coach</option>
                      <option value="Non-AC">Non-AC Tourist Coach</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                    Additional Requirements
                  </label>
                  <textarea
                    rows={3}
                    value={fdNotes}
                    onChange={(e) => setFdNotes(e.target.value)}
                    placeholder="Preferred pickup point in Perundurai, senior citizen needs, room preferences..."
                    className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Info className="h-4 w-4 text-[#D4AF37]" />
                    <span>No payment collected online.</span>
                  </p>
                  <Button type="submit" variant="gold" size="lg" disabled={submitting}>
                    {submitting ? 'Submitting Enquiry...' : 'Submit Fixed Departure Enquiry'}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* FORM 2: Private Group Tour Enquiry */}
          {activeTab === 'private' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm animate-fade-in-up">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                    Private Group Tour Enquiry
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Hire an entire 54-seat Ashok Leyland Tourist Coach (AC or Non-AC) for your
                    custom itinerary.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F6F9] px-3 py-1 text-xs font-semibold text-[#0B1F3A]">
                  <Users className="h-4 w-4 text-[#D4AF37]" /> Up to 54 Passengers
                </span>
              </div>

              {pgConfirmation && (
                <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-6 w-6 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="space-y-2">
                      <p className="font-bold text-base">
                        Private Group Enquiry Received! (Ref: {pgConfirmation.id})
                      </p>
                      <p className="text-xs sm:text-sm">{pgConfirmation.summary}</p>
                      <p className="text-xs text-emerald-800">
                        This is an enquiry only—not an automatic booking confirmation. Our team
                        will prepare a custom coach quote and contact you via phone or WhatsApp.
                      </p>
                      <a
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          `Hello ${settings.companyName}, I just submitted Private Group Enquiry ${pgConfirmation.id}. ${pgConfirmation.summary}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-lg bg-[#128C7E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E7367]"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Follow Up on WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {pgError && (
                <div className="mb-5">
                  <ErrorAlert message={pgError} onDismiss={() => setPgError('')} />
                </div>
              )}

              <form onSubmit={handlePrivateSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Customer / Coordinator Name *
                    </label>
                    <input
                      type="text"
                      value={pgName}
                      onChange={(e) => setPgName(e.target.value)}
                      placeholder="Full name"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={pgMobile}
                      onChange={(e) => setPgMobile(e.target.value)}
                      placeholder="10-digit mobile"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={pgEmail}
                      onChange={(e) => setPgEmail(e.target.value)}
                      placeholder="email@example.com"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Starting Location *
                    </label>
                    <input
                      type="text"
                      value={pgStart}
                      onChange={(e) => setPgStart(e.target.value)}
                      placeholder="e.g., Perundurai, Tamil Nadu"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Destination *
                    </label>
                    <input
                      type="text"
                      value={pgDestination}
                      onChange={(e) => setPgDestination(e.target.value)}
                      placeholder="e.g., Ooty, Munnar, Mysore..."
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Journey Date *
                    </label>
                    <input
                      type="date"
                      value={pgJourneyDate}
                      onChange={(e) => {
                        const nextJourney = e.target.value;
                        setPgJourneyDate(nextJourney);
                        const calc = calculateDurationFromDates(nextJourney, pgReturnDate);
                        if (calc) setPgDuration(calc.durationLabel);
                      }}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Return Date *
                    </label>
                    <input
                      type="date"
                      min={pgJourneyDate || undefined}
                      value={pgReturnDate}
                      onChange={(e) => {
                        const nextReturn = e.target.value;
                        setPgReturnDate(nextReturn);
                        const calc = calculateDurationFromDates(pgJourneyDate, nextReturn);
                        if (calc) setPgDuration(calc.durationLabel);
                      }}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Tour Duration *
                    </label>
                    <input
                      type="text"
                      value={pgDuration}
                      onChange={(e) => setPgDuration(e.target.value)}
                      placeholder="e.g., 3 Days / 2 Nights"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Number of Passengers (Max 54) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={54}
                      value={pgPassengers}
                      onChange={(e) => setPgPassengers(Number(e.target.value))}
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      AC or Non-AC Preference *
                    </label>
                    <select
                      value={pgBusPref}
                      onChange={(e) => setPgBusPref(e.target.value as BusTypeOption)}
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    >
                      <option value="AC">AC 54-Seat Ashok Leyland Coach</option>
                      <option value="Non-AC">Non-AC 54-Seat Ashok Leyland Coach</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                    Food &amp; Accommodation Requirements
                  </label>
                  <input
                    type="text"
                    value={pgFoodAccom}
                    onChange={(e) => setPgFoodAccom(e.target.value)}
                    placeholder="e.g., Veg/Non-veg meals, family rooms, student dormitory, or transport only"
                    className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                    Additional Requests
                  </label>
                  <textarea
                    rows={3}
                    value={pgRequests}
                    onChange={(e) => setPgRequests(e.target.value)}
                    placeholder="Special sightseeing stops, multiple pickup points, luggage requirements..."
                    className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Info className="h-4 w-4 text-[#D4AF37]" />
                    <span>Enquiry only — Manual quote &amp; confirmation via phone/WhatsApp.</span>
                  </p>
                  <Button type="submit" variant="gold" size="lg" disabled={submitting}>
                    {submitting ? 'Submitting Enquiry...' : 'Submit Private Group Enquiry'}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

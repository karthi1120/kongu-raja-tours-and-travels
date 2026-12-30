import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Star,
  Utensils,
  Youtube,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import type { BusTypeOption, ContactEnquiry, FoodSelectionOption } from '../types/travel';
import { calculatePackagePricing, getAllowedFoodOptions } from '../utils/pricing';
import { buildWhatsAppUrl, formatCurrencyINR } from '../utils/whatsapp';
import { Button, ErrorAlert, SectionHeading } from '../components/common/UIComponents';

export const ReviewsContactPage: React.FC = () => {
  const { settings, reviews, destinations, packages, addReview, submitContactEnquiry } =
    useTravelData();
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';
  const initialPkgId = searchParams.get('packageId') || '';
  const initialBusType: BusTypeOption =
    searchParams.get('busType') === 'Non-AC' ? 'Non-AC' : 'AC';
  const initialFoodParam = searchParams.get('food');
  const initialFood: FoodSelectionOption =
    initialFoodParam === 'Veg' || initialFoodParam === 'Non-Veg'
      ? initialFoodParam
      : 'Without Food';
  const initialPassengers = Math.min(
    54,
    Math.max(1, Number(searchParams.get('passengers')) || 2)
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [selectedPackageId, setSelectedPackageId] = useState(initialPkgId);
  const [busPreference, setBusPreference] = useState<BusTypeOption>(initialBusType);
  const [passengerCount, setPassengerCount] = useState(initialPassengers);
  const [foodSelection, setFoodSelection] = useState<FoodSelectionOption>(initialFood);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedEnquiry, setSubmittedEnquiry] = useState<ContactEnquiry | null>(null);
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);

  // Customer Review Submission State
  const [showReviewForm, setShowReviewForm] = useState(true);
  const [revName, setRevName] = useState('');
  const [revLocation, setRevLocation] = useState('');
  const [revDestination, setRevDestination] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState('');
  const [revError, setRevError] = useState('');
  const [revSuccess, setRevSuccess] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const approvedReviews = reviews.filter((r) => r.approved);
  const activeDestination = revDestination || destinations[0]?.name || 'Ooty';

  const selectedPackage = packages.find((p) => p.id === selectedPackageId) || null;
  const allowedFoodOptions = getAllowedFoodOptions(selectedPackage);
  const activeFoodSelection: FoodSelectionOption = allowedFoodOptions.includes(foodSelection)
    ? foodSelection
    : 'Without Food';
  const livePricing = calculatePackagePricing(
    selectedPackage,
    activeFoodSelection,
    passengerCount
  );

  useEffect(() => {
    const paramSubject = searchParams.get('subject');
    const paramPkgId = searchParams.get('packageId');
    const paramBus = searchParams.get('busType');
    const paramFood = searchParams.get('food');
    const paramPassengers = Number(searchParams.get('passengers'));

    if (paramSubject) setSubject(paramSubject);
    if (paramPkgId) setSelectedPackageId(paramPkgId);
    if (paramBus === 'AC' || paramBus === 'Non-AC') setBusPreference(paramBus);
    if (paramFood === 'Without Food' || paramFood === 'Veg' || paramFood === 'Non-Veg') {
      setFoodSelection(paramFood);
    }
    if (paramPassengers >= 1 && paramPassengers <= 54) {
      setPassengerCount(paramPassengers);
    }
  }, [searchParams]);

  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I have a travel enquiry.`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmittedEnquiry(null);

    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('Please fill in your name, mobile number, and enquiry message.');
      return;
    }

    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmittingEnquiry(true);
    try {
      const saved = await submitContactEnquiry({
        customerName: name.trim(),
        mobileNumber: digits,
        email: email.trim(),
        subject:
          subject.trim() ||
          (selectedPackage ? `Package Enquiry: ${selectedPackage.title}` : 'General Travel Enquiry'),
        message: message.trim(),
        ...(selectedPackage
          ? {
              packageId: selectedPackage.id,
              passengerCount: livePricing.passengerCount,
              busPreference,
              foodSelection: activeFoodSelection,
            }
          : {}),
      });
      setSubmittedEnquiry(saved);
      setName('');
      setPhone('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to submit enquiry. Please try again or contact us via WhatsApp.'
      );
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError('');
    setRevSuccess(false);

    if (!revName.trim() || !revLocation.trim() || !activeDestination.trim() || !revComment.trim()) {
      setRevError('Please complete your name, city/town, destination visited, and review comment.');
      return;
    }

    if (revComment.trim().length < 10) {
      setRevError('Please write at least 10 characters in your review comment.');
      return;
    }

    setSubmittingReview(true);
    try {
      await addReview({
        customerName: revName.trim(),
        location: revLocation.trim(),
        destinationVisited: activeDestination.trim(),
        rating: revRating,
        comment: revComment.trim(),
        date: new Date().toISOString().slice(0, 10),
        approved: true,
        isSamplePreview: false,
      });

      setRevSuccess(true);
      setRevName('');
      setRevLocation('');
      setRevRating(5);
      setRevComment('');
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Unable to save your review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div>
      {/* Banner */}
      <section className="kr-banner-bg py-16 text-white border-b-2 border-[#D4AF37]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#F0D77B]">
            Customer Reviews &amp; Contact Us
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            Traveler Feedback &amp; Get in Touch
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Read traveler reviews and connect directly with {settings.companyName} in{' '}
            {settings.location} via phone, WhatsApp, email, or our enquiry form.
          </p>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section className="py-14 bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Traveler Feedback (Sample Preview)"
            title="Customer Reviews"
            subtitle="Sample preview reviews shown alongside traveler feedback submitted directly below."
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {approvedReviews.map((rev) => (
              <div
                key={rev.id}
                className="relative flex flex-col justify-between rounded-2xl kr-glass-light p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#D4AF37]"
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
                  <p className="text-sm text-slate-700 leading-relaxed italic">“{rev.comment}”</p>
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

          {/* Customer Review Submission Card */}
          <div className="mt-10 rounded-2xl border border-slate-200 bg-[#F4F6F9] p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  Share Your Travel Review
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Traveled with {settings.companyName}? Rate your journey and leave your feedback
                  below.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowReviewForm((prev) => !prev)}
              >
                {showReviewForm ? 'Hide Review Form' : 'Write a Review'}
              </Button>
            </div>

            {showReviewForm && (
              <form onSubmit={handleReviewSubmit} noValidate className="mt-6 space-y-4">
                {revSuccess && (
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Thank you for your review!</p>
                      <p className="mt-0.5 text-xs">
                        Your feedback has been saved and published in the Customer Reviews section above.
                      </p>
                    </div>
                  </div>
                )}

                {revError && (
                  <ErrorAlert message={revError} onDismiss={() => setRevError('')} />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Full name"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      City / Town *
                    </label>
                    <input
                      type="text"
                      value={revLocation}
                      onChange={(e) => setRevLocation(e.target.value)}
                      placeholder="e.g., Perundurai"
                      required
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Destination Visited *
                    </label>
                    <select
                      value={activeDestination}
                      onChange={(e) => setRevDestination(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:outline-none"
                    >
                      {destinations.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                      <option value="Private Group Tour">Private Group Tour</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Star Rating *
                    </label>
                    <div className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2">
                      {[1, 2, 3, 4, 5].map((starValue) => (
                        <button
                          key={starValue}
                          type="button"
                          onClick={() => setRevRating(starValue)}
                          aria-label={`Rate ${starValue} out of 5 stars`}
                          className="p-0.5 cursor-pointer focus:outline-none"
                        >
                          <Star
                            className={`h-5 w-5 transition-colors ${
                              starValue <= revRating
                                ? 'fill-[#D4AF37] text-[#D4AF37]'
                                : 'text-slate-300 hover:text-[#D4AF37]/60'
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-1.5 text-xs font-semibold text-[#0B1F3A]">
                        {revRating}/5
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                    Your Review *
                  </label>
                  <textarea
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share your experience about the coach comfort, driver, and trip coordination..."
                    required
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>

                <div>
                  <Button type="submit" variant="gold" size="md" disabled={submittingReview}>
                    <Send className="h-4 w-4" />
                    <span>{submittingReview ? 'Submitting Review...' : 'Submit Customer Review'}</span>
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Contact Details + Map + Enquiry Form */}
      <section className="py-14 kr-ambient-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {settings.isPlaceholderContact && (
            <div className="mb-8 rounded-xl border border-amber-300 bg-amber-50/90 backdrop-blur-sm px-4 py-3 text-xs sm:text-sm text-amber-900">
              <strong>Preview Notice:</strong> Contact details below are placeholders so no real
              numbers are invented. The business owner can update live phone, WhatsApp, email,
              address, and social links anytime under <strong>Admin Login → Website Settings</strong>.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Contact Cards + Map */}
            <div className="lg:col-span-5 space-y-6">
              <div className="relative overflow-hidden rounded-2xl kr-glass-light p-6 space-y-5">
                <div className="absolute top-0 left-0 right-0 h-1.5 kr-gold-gradient" />
                <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  Company Contact Details
                </h2>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        Office Address
                      </p>
                      <p className="font-medium text-[#0B1F3A] mt-0.5">{settings.address}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37]">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Phone Number</p>
                      <p className="font-medium text-[#0B1F3A] mt-0.5">{settings.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#128C7E] text-white">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">WhatsApp</p>
                      <p className="font-medium text-[#0B1F3A] mt-0.5">
                        {settings.whatsappDisplay}
                      </p>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-xs font-semibold text-[#128C7E] hover:underline"
                      >
                        Start WhatsApp Chat →
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37]">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Email</p>
                      <p className="font-medium text-[#0B1F3A] mt-0.5 break-all">
                        {settings.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Social Links */}
                <div className="border-t border-slate-100 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                    Social Media
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={settings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#D4AF37]"
                    >
                      <Facebook className="h-4 w-4 text-[#0B1F3A]" />
                      <span>Facebook</span>
                    </a>
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#D4AF37]"
                    >
                      <Instagram className="h-4 w-4 text-[#0B1F3A]" />
                      <span>Instagram</span>
                    </a>
                    <a
                      href={settings.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#0B1F3A] hover:border-[#D4AF37]"
                    >
                      <Youtube className="h-4 w-4 text-[#0B1F3A]" />
                      <span>YouTube</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Location Map */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="bg-[#0B1F3A] px-5 py-3 text-white flex items-center justify-between">
                  <span className="text-sm font-semibold">Location Map — Perundurai, TN</span>
                  <a
                    href="https://maps.google.com/?q=Perundurai,+Tamil+Nadu"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#D4AF37] hover:underline"
                  >
                    Open in Maps
                  </a>
                </div>
                <iframe
                  title="Perundurai Tamil Nadu Map"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=77.54%2C11.24%2C77.63%2C11.31&layer=mapnik&marker=11.2756%2C77.5872"
                  className="h-64 w-full border-0"
                  loading="lazy"
                />
              </div>
            </div>

            {/* Right: Customer Enquiry Form */}
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-2xl kr-glass-light p-6 sm:p-8">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0B1F3A] via-[#153663] to-[#D4AF37]" />
                <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  Send a Customer Enquiry
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Have a question about routes, tour packages, pickup points in Perundurai, or
                  54-seat coach availability? Send us a message below.
                </p>

                {submittedEnquiry && (
                  <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 space-y-2">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">
                          Enquiry Message Saved (Ref:{' '}
                          {submittedEnquiry.referenceId || submittedEnquiry.id})
                        </p>
                        <p className="mt-1 text-xs">
                          Thank you for contacting {settings.companyName}. Your enquiry has been
                          saved and our team will get back to you shortly via phone or WhatsApp.
                        </p>
                      </div>
                    </div>

                    {submittedEnquiry.packageTitle && (
                      <div className="rounded-lg border border-emerald-200 bg-white/80 p-3 text-xs grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <span className="text-slate-500">Selected Package:</span>{' '}
                          <strong>{submittedEnquiry.packageTitle}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Number of Passengers:</span>{' '}
                          <strong>{submittedEnquiry.passengerCount || 1}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Food Selection:</span>{' '}
                          <strong>
                            {submittedEnquiry.foodSelection === 'Veg'
                              ? 'With Food – Veg'
                              : submittedEnquiry.foodSelection === 'Non-Veg'
                              ? 'With Food – Non-Veg'
                              : 'Without Food'}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Package Price / Person:</span>{' '}
                          <strong>
                            {formatCurrencyINR(submittedEnquiry.packagePricePerPerson ?? 0)}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Food Add-on / Person:</span>{' '}
                          <strong>
                            {formatCurrencyINR(submittedEnquiry.foodAddonPricePerPerson ?? 0)}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Final Total Amount:</span>{' '}
                          <strong className="text-emerald-800 font-bold">
                            {formatCurrencyINR(submittedEnquiry.totalAmount ?? 0)}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {error && (
                  <div className="mt-5">
                    <ErrorAlert message={error} onDismiss={() => setError('')} />
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        required
                        className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                        Subject
                      </label>
                      <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="e.g., 54-Seat Bus Enquiry"
                        className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Optional Tour Package & Food Add-on Selector */}
                  <div className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-4 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                          Tour Package (Optional)
                        </label>
                        <select
                          value={selectedPackageId}
                          onChange={(e) => {
                            const nextId = e.target.value;
                            setSelectedPackageId(nextId);
                            setFoodSelection('Without Food');
                          }}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:outline-none"
                        >
                          <option value="">General Enquiry (No Specific Package)</option>
                          {packages.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title} ({p.destinationName} •{' '}
                              {p.samplePricePerPerson
                                ? `${formatCurrencyINR(p.samplePricePerPerson)}/person`
                                : 'On Enquiry'}
                              )
                            </option>
                          ))}
                        </select>
                      </div>

                      {selectedPackage && (
                        <div>
                          <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                            Passengers
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={54}
                            value={passengerCount}
                            onChange={(e) =>
                              setPassengerCount(
                                Math.min(54, Math.max(1, Number(e.target.value) || 1))
                              )
                            }
                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {selectedPackage && (
                      <div className="space-y-3 border-t border-slate-200 pt-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
                            <Utensils className="h-4 w-4 text-[#D4AF37]" />
                            <span>Food Preference</span>
                          </span>
                          <select
                            value={busPreference}
                            onChange={(e) => setBusPreference(e.target.value as BusTypeOption)}
                            aria-label="Bus Coach Preference"
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#0B1F3A]"
                          >
                            <option value="AC">AC Coach</option>
                            <option value="Non-AC">Non-AC Coach</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {allowedFoodOptions.map((option) => {
                            const isSelected = activeFoodSelection === option;
                            const addonPrice =
                              option === 'Veg'
                                ? selectedPackage.vegFoodPrice ?? 0
                                : option === 'Non-Veg'
                                ? selectedPackage.nonVegFoodPrice ?? 0
                                : 0;
                            const optionLabel =
                              option === 'Veg'
                                ? 'With Food – Veg'
                                : option === 'Non-Veg'
                                ? 'With Food – Non-Veg'
                                : 'Without Food';

                            return (
                              <button
                                key={option}
                                type="button"
                                onClick={() => setFoodSelection(option)}
                                className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                  isSelected
                                    ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white shadow-sm'
                                    : 'border-slate-200 bg-white text-[#0B1F3A] hover:border-[#D4AF37]'
                                }`}
                              >
                                <p className="text-xs font-bold">{optionLabel}</p>
                                <p
                                  className={`mt-1 text-xs ${
                                    isSelected ? 'text-[#D4AF37]' : 'text-slate-600'
                                  }`}
                                >
                                  {option === 'Without Food'
                                    ? 'Original package price'
                                    : `+${formatCurrencyINR(addonPrice)} / person`}
                                </p>
                              </button>
                            );
                          })}
                        </div>

                        {!selectedPackage.foodAvailable ? (
                          <p className="text-xs text-slate-500">
                            Optional food add-on is disabled for this package (Without Food only).
                          </p>
                        ) : activeFoodSelection === 'Veg' && selectedPackage.vegFoodDetails ? (
                          <p className="rounded-lg bg-white border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
                            <strong>Veg Food Details:</strong> {selectedPackage.vegFoodDetails}
                          </p>
                        ) : activeFoodSelection === 'Non-Veg' &&
                          selectedPackage.nonVegFoodDetails ? (
                          <p className="rounded-lg bg-white border border-amber-200 px-3 py-2 text-xs text-amber-900">
                            <strong>Non-Veg Food Details:</strong>{' '}
                            {selectedPackage.nonVegFoodDetails}
                          </p>
                        ) : null}

                        {selectedPackage.samplePricePerPerson ? (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl bg-white p-3.5 border border-slate-200 text-xs">
                            <div>
                              <span className="text-slate-500 block">Package Price / Person</span>
                              <strong className="text-sm text-[#0B1F3A]">
                                {formatCurrencyINR(livePricing.packagePricePerPerson)}
                              </strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">Food Add-on / Person</span>
                              <strong className="text-sm text-[#0B1F3A]">
                                {formatCurrencyINR(livePricing.foodAddonPricePerPerson)}
                              </strong>
                            </div>
                            <div>
                              <span className="text-slate-500 block">
                                Final Total ({livePricing.passengerCount}{' '}
                                {livePricing.passengerCount === 1 ? 'Passenger' : 'Passengers'})
                              </span>
                              <strong className="font-display text-lg text-[#0B1F3A]">
                                {formatCurrencyINR(livePricing.totalAmount)}
                              </strong>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-1.5">
                      Message / Enquiry Details *
                    </label>
                    <textarea
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your travel dates, group size, destination, or any questions..."
                      required
                      className="w-full rounded-xl border border-slate-300 bg-[#F4F6F9] px-3.5 py-2.5 text-sm text-[#0B1F3A] focus:border-[#D4AF37] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <Button type="submit" variant="primary" size="lg" disabled={submittingEnquiry}>
                      <Send className="h-4 w-4 text-[#D4AF37]" />
                      <span>
                        {submittingEnquiry ? 'Saving Enquiry...' : 'Submit Contact Enquiry'}
                      </span>
                    </Button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#128C7E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0E7367]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

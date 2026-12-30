import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, MapPin, BusFront, Utensils, Users, X } from 'lucide-react';
import type {
  BusTypeOption,
  Destination,
  FoodSelectionOption,
  TourPackage,
} from '../../types/travel';
import { useTravelData } from '../../context/TravelDataContext';
import { calculatePackagePricing, getAllowedFoodOptions } from '../../utils/pricing';
import { buildWhatsAppUrl, formatCurrencyINR, formatDateReadable } from '../../utils/whatsapp';
import { StatusBadge, WhatsAppActionLink } from '../common/UIComponents';

interface PackageDetailModalProps {
  pkg: TourPackage | null;
  destination?: Destination;
  selectedBusType?: BusTypeOption;
  onClose: () => void;
}

export const PackageDetailModal: React.FC<PackageDetailModalProps> = ({
  pkg,
  destination,
  selectedBusType,
  onClose,
}) => {
  const { settings } = useTravelData();
  const [passengerCount, setPassengerCount] = useState(2);
  const [foodSelection, setFoodSelection] = useState<FoodSelectionOption>('Without Food');

  useEffect(() => {
    setFoodSelection('Without Food');
    setPassengerCount(2);
  }, [pkg?.id]);

  if (!pkg) return null;

  const activeBusType = selectedBusType ?? pkg.busType;
  const allowedFoodOptions = getAllowedFoodOptions(pkg);
  const activeFoodSelection: FoodSelectionOption = allowedFoodOptions.includes(foodSelection)
    ? foodSelection
    : 'Without Food';

  const pricing = calculatePackagePricing(pkg, activeFoodSelection, passengerCount);

  const foodLabel =
    activeFoodSelection === 'Veg'
      ? 'With Food – Veg'
      : activeFoodSelection === 'Non-Veg'
      ? 'With Food – Non-Veg'
      : 'Without Food';

  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I want to enquire about "${pkg.title}" (${pkg.durationLabel}, ${activeBusType} 54-seat coach, Departure: ${pkg.departureDate}, Passengers: ${pricing.passengerCount}, Food: ${foodLabel}${pricing.totalAmount > 0 ? `, Estimated Total: ${formatCurrencyINR(pricing.totalAmount)}` : ''}).`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/70 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pkg-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/60 bg-white/95 backdrop-blur-xl shadow-2xl">
        {/* Header Image */}
        <div className="relative h-56 sm:h-64 bg-[#0B1F3A]">
          <img
            src={pkg.imageUrl}
            alt={pkg.destinationName}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A] via-[#0B1F3A]/40 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close package details"
            className="absolute top-4 right-4 rounded-full bg-white/80 backdrop-blur-md border border-white/60 p-2 text-[#0B1F3A] shadow-md hover:bg-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 rounded-2xl kr-glass-dark p-4 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <StatusBadge status={activeBusType} />
              <span className="rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-xs font-bold text-[#0B1F3A]">
                {pkg.durationLabel}
              </span>
            </div>
            <h2 id="pkg-modal-title" className="font-display text-2xl sm:text-3xl font-bold">
              {pkg.title}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Quick Facts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl bg-[#F4F6F9] p-4 text-sm">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-[#D4AF37] shrink-0" />
              <div>
                <p className="text-[11px] uppercase text-slate-500">Departure → Return</p>
                <p className="font-semibold text-[#0B1F3A]">
                  {formatDateReadable(pkg.departureDate)} → {formatDateReadable(pkg.returnDate)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <BusFront className="h-5 w-5 text-[#D4AF37] shrink-0" />
              <div>
                <p className="text-[11px] uppercase text-slate-500">Coach Details</p>
                <p className="font-semibold text-[#0B1F3A]">
                  Ashok Leyland 54-Seat ({activeBusType})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="h-5 w-5 text-[#D4AF37] shrink-0" />
              <div>
                <p className="text-[11px] uppercase text-slate-500">Package Price / Person</p>
                <p className="font-semibold text-[#0B1F3A]">
                  {pkg.samplePricePerPerson
                    ? `${formatCurrencyINR(pkg.samplePricePerPerson)} / person`
                    : 'Contact for Quote'}
                </p>
              </div>
            </div>
          </div>

          {/* Optional Food Add-on & Dynamic Price Calculator */}
          <div className="rounded-xl border border-[#D4AF37]/50 bg-[#F4F6F9] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                <Utensils className="h-5 w-5 text-[#D4AF37]" />
                <span>Food Preference &amp; Estimate Calculator</span>
              </h3>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0B1F3A]" />
                <label htmlFor="modal-passengers" className="text-xs font-semibold text-[#0B1F3A]">
                  Passengers:
                </label>
                <input
                  id="modal-passengers"
                  type="number"
                  min={1}
                  max={54}
                  value={passengerCount}
                  onChange={(e) =>
                    setPassengerCount(Math.min(54, Math.max(1, Number(e.target.value) || 1)))
                  }
                  className="w-16 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm font-semibold text-[#0B1F3A]"
                />
              </div>
            </div>

            {/* Food Preference Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {allowedFoodOptions.map((option) => {
                const isSelected = activeFoodSelection === option;
                const pricePerPerson =
                  option === 'Veg'
                    ? pkg.vegFoodPrice ?? 0
                    : option === 'Non-Veg'
                    ? pkg.nonVegFoodPrice ?? 0
                    : 0;
                const label =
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
                    <p className="text-xs font-bold">{label}</p>
                    <p
                      className={`mt-1 text-xs ${
                        isSelected ? 'text-[#D4AF37]' : 'text-slate-600'
                      }`}
                    >
                      {option === 'Without Food'
                        ? 'Original package price'
                        : `+${formatCurrencyINR(pricePerPerson)} / person`}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Selected Food Details */}
            {!pkg.foodAvailable ? (
              <p className="text-xs text-slate-500">
                Optional food add-on is not enabled for this package (Without Food only).
              </p>
            ) : activeFoodSelection === 'Veg' && pkg.vegFoodDetails ? (
              <p className="rounded-lg bg-white border border-emerald-200 px-3 py-2 text-xs text-emerald-900">
                <strong>Veg Food Details:</strong> {pkg.vegFoodDetails}
              </p>
            ) : activeFoodSelection === 'Non-Veg' && pkg.nonVegFoodDetails ? (
              <p className="rounded-lg bg-white border border-amber-200 px-3 py-2 text-xs text-amber-900">
                <strong>Non-Veg Food Details:</strong> {pkg.nonVegFoodDetails}
              </p>
            ) : null}

            {/* Live Price Breakdown */}
            {pkg.samplePricePerPerson ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl bg-white p-3.5 border border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Package Price / Person</span>
                  <strong className="text-sm text-[#0B1F3A]">
                    {formatCurrencyINR(pricing.packagePricePerPerson)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Food Add-on / Person</span>
                  <strong className="text-sm text-[#0B1F3A]">
                    {formatCurrencyINR(pricing.foodAddonPricePerPerson)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">
                    Total ({pricing.passengerCount}{' '}
                    {pricing.passengerCount === 1 ? 'Passenger' : 'Passengers'})
                  </span>
                  <strong className="font-display text-lg text-[#0B1F3A]">
                    {formatCurrencyINR(pricing.totalAmount)}
                  </strong>
                </div>
              </div>
            ) : null}
          </div>

          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2">
            Note: {pkg.priceNote}. No online payment or instant ticket purchase — final seats and
            pricing are confirmed manually by {settings.companyName} via phone or WhatsApp.
          </p>

          {/* Destination Info & Attractions */}
          {destination && (
            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-display text-lg font-bold text-[#0B1F3A] flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#D4AF37]" />
                  <span>About {destination.name} ({destination.region})</span>
                </h3>
                <span className="text-xs font-medium text-slate-500">
                  Best Time: {destination.bestTimeToVisit}
                </span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{destination.description}</p>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0B1F3A] mb-2">
                  Key Tourist Attractions
                </p>
                <div className="flex flex-wrap gap-2">
                  {destination.attractions.map((attr) => (
                    <span
                      key={attr}
                      className="rounded-full bg-[#F4F6F9] border border-slate-200 px-3 py-1 text-xs font-medium text-[#0B1F3A]"
                    >
                      {attr}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Day-wise Itinerary */}
          <div>
            <h3 className="font-display text-lg font-bold text-[#0B1F3A] mb-3">
              Day-Wise Itinerary
            </h3>
            <div className="space-y-3">
              {pkg.itinerary.map((day) => (
                <div
                  key={day.day}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-center gap-2.5 mb-2">
                    <span className="inline-flex h-7 items-center rounded-md bg-[#0B1F3A] px-2.5 text-xs font-bold text-[#D4AF37]">
                      Day {day.day}
                    </span>
                    <h4 className="font-semibold text-[#0B1F3A]">{day.title}</h4>
                  </div>
                  <ul className="space-y-1.5 pl-1">
                    {day.activities.map((act, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-slate-600">
                        <CheckCircle2 className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Footer */}
          <div className="flex flex-col sm:flex-row gap-3 border-t border-slate-200 pt-4">
            <Link
              to={`/reviews-contact?packageId=${encodeURIComponent(pkg.id)}&busType=${encodeURIComponent(activeBusType)}&food=${encodeURIComponent(activeFoodSelection)}&passengers=${pricing.passengerCount}&subject=${encodeURIComponent(`Package Enquiry: ${pkg.title} (${pkg.destinationName}, ${activeBusType} Coach, ${pkg.departureDate})`)}`}
              onClick={onClose}
              className="flex-1 inline-flex items-center justify-center rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#143258] transition-colors"
            >
              Send Tour Enquiry
            </Link>
            <WhatsAppActionLink
              href={waHref}
              label="Enquire on WhatsApp"
              size="md"
              className="flex-1 rounded-xl py-3"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

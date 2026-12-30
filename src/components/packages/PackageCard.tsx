import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, BusFront, ArrowRight } from 'lucide-react';
import type { BusTypeOption, TourPackage } from '../../types/travel';
import { useTravelData } from '../../context/TravelDataContext';
import { buildWhatsAppUrl, formatCurrencyINR, formatDateReadable } from '../../utils/whatsapp';
import { StatusBadge, WhatsAppActionLink } from '../common/UIComponents';

interface PackageCardProps {
  pkg: TourPackage;
  selectedBusType?: BusTypeOption;
  onViewDetails: (pkg: TourPackage) => void;
}

export const PackageCard: React.FC<PackageCardProps> = ({
  pkg,
  selectedBusType,
  onViewDetails,
}) => {
  const { settings } = useTravelData();
  const activeBusType = selectedBusType ?? pkg.busType;

  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I would like to enquire about the "${pkg.title}" (${pkg.destinationName}, ${pkg.durationLabel}, ${activeBusType} Coach, Departure: ${pkg.departureDate}).`
  );

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl kr-glass-light transition-all duration-300 hover:-translate-y-1.5 hover:border-[#D4AF37]/60">
      <div className="relative h-56 overflow-hidden bg-[#0B1F3A]">
        <img
          src={pkg.imageUrl}
          alt={pkg.destinationName}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071426]/90 via-[#0B1F3A]/25 to-transparent" />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <StatusBadge status={activeBusType} />
          {pkg.isSamplePreview && (
            <span className="rounded-full bg-white/80 backdrop-blur-md border border-white/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0B1F3A]">
              Sample Preview
            </span>
          )}
        </div>
        <div className="absolute bottom-3 left-4 right-4 rounded-xl kr-glass-dark px-3.5 py-2.5 text-white">
          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#F0D77B]">
            <MapPin className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>{pkg.destinationName}</span>
          </p>
          <h3 className="font-display text-lg font-bold leading-snug">{pkg.title}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="grid grid-cols-2 gap-2.5 text-xs text-slate-600 mb-4">
          <div className="flex items-center gap-1.5 rounded-xl bg-[#F7F8FB] border border-slate-200/70 px-2.5 py-2">
            <Clock className="h-4 w-4 text-[#D4AF37] shrink-0" />
            <span className="font-semibold text-[#0B1F3A]">{pkg.durationLabel}</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-[#F7F8FB] border border-slate-200/70 px-2.5 py-2">
            <BusFront className="h-4 w-4 text-[#D4AF37] shrink-0" />
            <span className="font-semibold text-[#0B1F3A]">54-Seat {activeBusType}</span>
          </div>
          <div className="col-span-2 flex items-center gap-1.5 rounded-xl bg-[#F7F8FB] border border-slate-200/70 px-2.5 py-2">
            <Calendar className="h-4 w-4 text-[#D4AF37] shrink-0" />
            <span>
              <strong className="text-[#0B1F3A]">{formatDateReadable(pkg.departureDate)}</strong>
              {' → '}
              <strong className="text-[#0B1F3A]">{formatDateReadable(pkg.returnDate)}</strong>
            </span>
          </div>
        </div>

        <ul className="space-y-1.5 text-xs text-slate-600 mb-5 flex-1">
          {pkg.highlights.slice(0, 3).map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#D4AF37] shrink-0" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="border-t border-slate-100 pt-4">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-slate-500">
                Sample Estimate / Person
              </span>
              <span className="font-display text-2xl font-bold text-[#0B1F3A]">
                {pkg.samplePricePerPerson ? formatCurrencyINR(pkg.samplePricePerPerson) : 'On Enquiry'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onViewDetails(pkg)}
              className="inline-flex items-center gap-1 rounded-lg bg-[#FDF8E8] border border-[#D4AF37]/40 px-2.5 py-1.5 text-xs font-bold text-[#9A7414] hover:bg-[#F7ECC8] transition-colors cursor-pointer"
            >
              <span>View Itinerary</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to={`/reviews-contact?packageId=${encodeURIComponent(pkg.id)}&busType=${encodeURIComponent(activeBusType)}&subject=${encodeURIComponent(`Package Enquiry: ${pkg.title} (${pkg.destinationName}, ${activeBusType} Coach)`)}`}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#0B1F3A] to-[#153663] px-3 py-2.5 text-xs font-semibold text-white hover:from-[#122D54] hover:to-[#1B457D] shadow-sm transition-all"
            >
              Enquire Now
            </Link>
            <WhatsAppActionLink href={waHref} label="WhatsApp" />
          </div>
        </div>
      </div>
    </article>
  );
};

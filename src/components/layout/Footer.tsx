import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { useTravelData } from '../../context/TravelDataContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { BrandLogo } from '../common/BrandLogo';
import { NAV_MODULES } from './Navbar';

export const Footer: React.FC = () => {
  const { settings } = useTravelData();

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I would like to enquire about a tour package or 54-seat tourist coach.`
  );

  return (
    <footer className="relative overflow-hidden kr-banner-bg text-slate-300 border-t-4 border-[#D4AF37]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm leading-relaxed text-slate-300">
              Dedicated tourist coach travel operator in Perundurai, Tamil Nadu, offering 54-seat
              Ashok Leyland AC &amp; Non-AC coaches for family tours, pilgrimage trips, and private
              group travel across South India.
            </p>
            <div className="inline-flex items-center gap-2 rounded-xl kr-glass-dark px-3.5 py-2 text-xs text-[#F0D77B]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4AF37]" />
              <span>Enquiry-Based Travel • Manual Owner Confirmation</span>
            </div>
          </div>

          {/* Navigation Modules */}
          <div>
            <h3 className="font-display text-base font-bold text-white mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm">
              {NAV_MODULES.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="hover:text-[#D4AF37] transition-colors inline-flex items-center gap-2"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#D4AF37]" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Fleet & Destinations */}
          <div>
            <h3 className="font-display text-base font-bold text-white mb-4">Fleet &amp; Routes</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>Ashok Leyland Tourist Coach</li>
              <li>54-Seater AC &amp; Non-AC Buses</li>
              <li>Ooty • Kodaikanal • Valparai</li>
              <li>Munnar • Mysore • Rameswaram</li>
              <li>Fixed Departure &amp; Private Group Tours</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-base font-bold text-white mb-4">Contact Details</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-[#D4AF37] shrink-0" />
                <span>{settings.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-[#D4AF37] shrink-0" />
                <span className="break-all">{settings.email}</span>
              </li>
            </ul>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#128C7E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0E7367] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. Located in {settings.location}.
          </p>
          <p>
            Sample preview prices, reviews &amp; placeholder contacts shown for frontend preview only.
          </p>
        </div>
      </div>
    </footer>
  );
};

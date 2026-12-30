import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Phone, X } from 'lucide-react';
import { useTravelData } from '../../context/TravelDataContext';
import { BrandLogo } from '../common/BrandLogo';

export const NAV_MODULES = [
  { label: 'Home & About Us', path: '/' },
  { label: 'Our Fleet & Gallery', path: '/fleet-gallery' },
  { label: 'Tour Packages & Destinations', path: '/packages' },
  { label: 'Active Trips', path: '/active-trips' },
  { label: 'Drivers', path: '/drivers' },
  { label: 'Reviews & Contact Us', path: '/reviews-contact' },
  { label: 'Admin Login', path: '/admin' },
] as const;

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useTravelData();

  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/75 backdrop-blur-xl shadow-[0_6px_24px_-8px_rgba(11,31,58,0.16)]">
      {/* Top Info Strip */}
      <div className="bg-gradient-to-r from-[#071426] via-[#0B1F3A] to-[#13315C] text-white text-xs border-b border-[#D4AF37]/20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 text-slate-200">
            <span className="inline-block h-2 w-2 rounded-full bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.9)]" />
            <span>
              Perundurai, Tamil Nadu • Ashok Leyland 54-Seat Tourist Coaches (AC &amp; Non-AC)
            </span>
          </p>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline text-[#F0D77B] font-medium">
              Enquiry-Only Portal • Manual Confirmation via Phone / WhatsApp
            </span>
            <a
              href={`tel:${settings.phone.replace(/[^+\d]/g, '')}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-0.5 font-semibold text-white hover:bg-[#D4AF37] hover:text-[#0B1F3A] transition-colors"
            >
              <Phone className="h-3 w-3 text-[#D4AF37] group-hover:text-[#0B1F3A]" />
              <span>{settings.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setMobileOpen(false)} className="focus:outline-none">
          <BrandLogo compact />
        </Link>

        {/* Desktop Links */}
        <nav aria-label="Main Navigation" className="hidden xl:flex items-center gap-1">
          {NAV_MODULES.map((item) => {
            const isAdmin = item.path === '/admin';
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => {
                  if (isAdmin) {
                    return `ml-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs 2xl:text-sm font-semibold transition-all ${
                      isActive
                        ? 'border-[#0B1F3A] bg-[#0B1F3A] text-[#F0D77B] shadow-sm'
                        : 'border-[#D4AF37]/60 bg-[#FDF8E8] text-[#0B1F3A] hover:border-[#D4AF37] hover:bg-[#F7ECC8]'
                    }`;
                  }
                  return `whitespace-nowrap rounded-xl px-2.5 2xl:px-3 py-2 text-xs 2xl:text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#0B1F3A] to-[#153663] text-[#F0D77B] font-semibold shadow-sm'
                      : 'text-[#0B1F3A] hover:bg-[#F2F5FA] hover:text-[#153663]'
                  }`;
                }}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="xl:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-[#0B1F3A] hover:bg-[#F4F6F9]"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="xl:hidden border-t border-white/60 bg-white/90 backdrop-blur-xl px-4 py-4 shadow-lg"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_MODULES.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#0B1F3A] text-[#D4AF37] font-semibold'
                      : 'text-[#0B1F3A] hover:bg-[#F4F6F9]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
};

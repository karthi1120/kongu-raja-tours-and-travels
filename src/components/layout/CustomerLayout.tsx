import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useTravelData } from '../../context/TravelDataContext';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings } = useTravelData();
  const floatingHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I would like to enquire about a tour / coach booking.`
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FB]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />

      {/* Floating WhatsApp Button on all customer pages */}
      <a
        href={floatingHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Enquiry"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#128C7E] to-[#0F766E] px-5 py-3 text-sm font-semibold text-white shadow-2xl ring-2 ring-white/90 transition-transform hover:scale-105 hover:brightness-110 animate-float-slow"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">WhatsApp Enquiry</span>
      </a>
    </div>
  );
};

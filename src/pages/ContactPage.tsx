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
  Youtube,
} from 'lucide-react';
import { useTravelData } from '../context/TravelDataContext';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { Button, ErrorAlert } from '../components/common/UIComponents';

export const ContactPage: React.FC = () => {
  const { settings } = useTravelData();
  const [searchParams] = useSearchParams();
  const initialSubject = searchParams.get('subject') || '';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const paramSubject = searchParams.get('subject');
    if (paramSubject) {
      setSubject(paramSubject);
    }
  }, [searchParams]);

  const waHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.companyName}, I have a travel enquiry.`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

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

    setSubmitted(true);
    setName('');
    setPhone('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div>
      {/* Banner */}
      <section className="bg-[#0B1F3A] py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-block rounded-full bg-[#D4AF37]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">
            Contact Us
          </span>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold">
            Get in Touch with {settings.companyName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
            Located in {settings.location}. Reach us directly by phone, email, WhatsApp, or send
            your general enquiry below.
          </p>
        </div>
      </section>

      <section className="py-14 bg-[#F4F6F9]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {settings.isPlaceholderContact && (
            <div className="mb-8 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-900">
              <strong>Preview Notice:</strong> Contact details below are placeholders so no real
              numbers are invented. The business owner can update live phone, WhatsApp, email,
              address, and social links anytime under <strong>Admin Login → Website Settings</strong>.
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Contact Cards + Map */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
                <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  Company Contact Details
                </h2>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase text-slate-500">Office Address</p>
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
              <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
                <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  Send a Customer Enquiry
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Have a question about routes, pickup points in Perundurai, or custom coach hire?
                  Send us a message below.
                </p>

                {submitted && (
                  <div className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Enquiry Message Received</p>
                      <p className="mt-1 text-xs">
                        Thank you for contacting {settings.companyName}. Our team will get back to
                        you shortly via phone or WhatsApp.
                      </p>
                    </div>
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
                    <Button type="submit" variant="primary" size="lg">
                      <Send className="h-4 w-4 text-[#D4AF37]" />
                      <span>Submit Contact Enquiry</span>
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

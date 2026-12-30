import React, { useMemo, useState } from 'react';
import { MessageCircle, Search, Trash2, Users } from 'lucide-react';
import { useTravelData } from '../../context/TravelDataContext';
import type { EnquiryStatus } from '../../types/travel';
import { buildWhatsAppUrl, formatCurrencyINR, formatDateReadable } from '../../utils/whatsapp';
import { Button, EmptyState, ErrorAlert, StatusBadge } from '../common/UIComponents';

const ENQUIRY_STATUSES: EnquiryStatus[] = ['New', 'Contacted', 'Confirmed Manually', 'Closed'];

/* 6. Booking & Contact Enquiry Management */
export const AdminFixedEnquiryManagement: React.FC = () => {
  const {
    fixedEnquiries,
    contactEnquiries,
    updateFixedEnquiryStatus,
    deleteFixedEnquiry,
    updateContactEnquiryStatus,
    deleteContactEnquiry,
    settings,
  } = useTravelData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [actionError, setActionError] = useState('');

  const combined = useMemo(() => {
    const fixedItems = fixedEnquiries.map((e) => ({
      kind: 'fixed' as const,
      id: e.id,
      displayRef: e.id,
      customerName: e.customerName,
      mobileNumber: e.mobileNumber,
      email: e.email,
      title: e.packageTitle || 'Fixed Departure Enquiry',
      meta: `Travel Date: ${formatDateReadable(e.travelDate)} • Guests: ${e.adults} Adults, ${e.children} Children`,
      busPreference: e.busPreference,
      packageTitle: e.packageTitle,
      passengerCount: e.passengerCount || e.adults + e.children,
      foodSelection: e.foodSelection,
      packagePricePerPerson: e.packagePricePerPerson,
      foodAddonPricePerPerson: e.foodAddonPricePerPerson,
      totalAmount: e.totalAmount,
      details: e.additionalRequirements,
      status: e.status,
      createdAt: e.createdAt,
    }));

    const contactItems = contactEnquiries.map((e) => ({
      kind: 'contact' as const,
      id: e.id,
      displayRef: e.referenceId || e.id,
      customerName: e.customerName,
      mobileNumber: e.mobileNumber,
      email: e.email,
      title: e.subject || 'Contact Us Enquiry',
      meta: `Submitted: ${formatDateReadable(e.createdAt)}`,
      busPreference: e.busPreference || null,
      packageTitle: e.packageTitle,
      passengerCount: e.passengerCount,
      foodSelection: e.foodSelection,
      packagePricePerPerson: e.packagePricePerPerson,
      foodAddonPricePerPerson: e.foodAddonPricePerPerson,
      totalAmount: e.totalAmount,
      details: e.message,
      status: e.status,
      createdAt: e.createdAt,
    }));

    return [...contactItems, ...fixedItems].filter((e) => {
      const sMatch =
        !search.trim() ||
        e.customerName.toLowerCase().includes(search.toLowerCase()) ||
        e.mobileNumber.includes(search) ||
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.displayRef.toLowerCase().includes(search.toLowerCase());
      const stMatch = statusFilter === 'All' || e.status === statusFilter;
      return sMatch && stMatch;
    });
  }, [fixedEnquiries, contactEnquiries, search, statusFilter]);

  const handleStatusChange = async (
    kind: 'fixed' | 'contact',
    id: string,
    status: EnquiryStatus
  ) => {
    setActionError('');
    try {
      if (kind === 'fixed') {
        await updateFixedEnquiryStatus(id, status);
      } else {
        await updateContactEnquiryStatus(id, status);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update enquiry status.');
    }
  };

  const handleDelete = async (kind: 'fixed' | 'contact', id: string) => {
    if (!window.confirm('Delete this enquiry record from MongoDB?')) return;
    setActionError('');
    try {
      if (kind === 'fixed') {
        await deleteFixedEnquiry(id);
      } else {
        await deleteContactEnquiry(id);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Booking &amp; Contact Enquiry Management
        </h2>
        <p className="text-sm text-slate-600">
          Review customer enquiries saved in MongoDB and update manual confirmation status.
        </p>
      </div>

      {actionError && <ErrorAlert message={actionError} onDismiss={() => setActionError('')} />}

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, mobile, subject, or ID..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | EnquiryStatus)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {combined.length === 0 ? (
        <EmptyState
          title="No enquiries found"
          description="Submitted customer contact and tour enquiries will appear here for manual follow-up."
        />
      ) : (
        <div className="space-y-4">
          {combined.map((enq) => (
            <div
              key={enq.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {enq.displayRef}
                    </span>
                    <StatusBadge status={enq.status} />
                    {enq.busPreference && <StatusBadge status={enq.busPreference} />}
                    <span className="rounded-full bg-[#F4F6F9] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#0B1F3A]">
                      {enq.kind === 'contact' ? 'Contact Form' : 'Fixed Departure'}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                    {enq.customerName} — {enq.title}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Mobile: <strong>{enq.mobileNumber}</strong>
                    {enq.email ? ` • Email: ${enq.email}` : ''} • {enq.meta}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      void handleStatusChange(enq.kind, enq.id, e.target.value as EnquiryStatus)
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <a
                    href={buildWhatsAppUrl(
                      enq.mobileNumber.length >= 10
                        ? `91${enq.mobileNumber.slice(-10)}`
                        : settings.whatsappNumber,
                      `Hello ${enq.customerName}, regarding your enquiry ${enq.displayRef} (${enq.title}) with ${settings.companyName}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#128C7E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0E7367]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Reply
                  </a>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => void handleDelete(enq.kind, enq.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {enq.packageTitle && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 rounded-xl border border-slate-200 bg-[#F4F6F9] px-3 py-2.5 text-xs">
                  <div>
                    <span className="text-slate-500 block">Selected Package</span>
                    <strong className="text-[#0B1F3A]">{enq.packageTitle}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Passengers</span>
                    <strong className="text-[#0B1F3A]">{enq.passengerCount || 1}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Food Selection</span>
                    <strong className="text-[#0B1F3A]">
                      {enq.foodSelection || 'Without Food'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Package / Person</span>
                    <strong className="text-[#0B1F3A]">
                      {formatCurrencyINR(enq.packagePricePerPerson ?? 0)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Food Add-on / Person</span>
                    <strong className="text-[#0B1F3A]">
                      {formatCurrencyINR(enq.foodAddonPricePerPerson ?? 0)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Final Total</span>
                    <strong className="text-emerald-700 font-bold">
                      {formatCurrencyINR(enq.totalAmount ?? 0)}
                    </strong>
                  </div>
                </div>
              )}

              {enq.details && (
                <p className="rounded-lg bg-[#F4F6F9] px-3 py-2 text-xs text-slate-700">
                  <strong>Message / Notes:</strong> {enq.details}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* 7. Private Group Enquiry Management */
export const AdminPrivateEnquiryManagement: React.FC = () => {
  const { privateEnquiries, updatePrivateEnquiryStatus, deletePrivateEnquiry, settings } =
    useTravelData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [actionError, setActionError] = useState('');

  const filtered = useMemo(() => {
    return privateEnquiries.filter((e) => {
      const sMatch =
        !search.trim() ||
        e.customerName.toLowerCase().includes(search.toLowerCase()) ||
        e.destination.toLowerCase().includes(search.toLowerCase()) ||
        e.mobileNumber.includes(search) ||
        e.id.toLowerCase().includes(search.toLowerCase());
      const stMatch = statusFilter === 'All' || e.status === statusFilter;
      return sMatch && stMatch;
    });
  }, [privateEnquiries, search, statusFilter]);

  const handleStatusChange = async (id: string, status: EnquiryStatus) => {
    setActionError('');
    try {
      await updatePrivateEnquiryStatus(id, status);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this private group enquiry from MongoDB?')) return;
    setActionError('');
    try {
      await deletePrivateEnquiry(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete enquiry.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Private Group Enquiry Management
        </h2>
        <p className="text-sm text-slate-600">
          Manage custom 54-seat coach group enquiries, route dates, and manual quotes.
        </p>
      </div>

      {actionError && <ErrorAlert message={actionError} onDismiss={() => setActionError('')} />}

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer, destination, mobile, or ID..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | EnquiryStatus)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          {ENQUIRY_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No private group enquiries found"
          description="Submitted Private Group Tour enquiries will appear here for custom quoting."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((enq) => (
            <div
              key={enq.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {(enq as { referenceId?: string }).referenceId || enq.id}
                    </span>
                    <StatusBadge status={enq.status} />
                    <StatusBadge status={enq.busPreference} />
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F6F9] px-2.5 py-0.5 text-xs font-semibold text-[#0B1F3A]">
                      <Users className="h-3 w-3 text-[#D4AF37]" /> {enq.passengerCount} Passengers
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-[#0B1F3A]">
                    {enq.customerName}: {enq.startingLocation} → {enq.destination}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Mobile: <strong>{enq.mobileNumber}</strong> • Email: {enq.email} • Dates:{' '}
                    <strong>
                      {formatDateReadable(enq.journeyDate)} → {formatDateReadable(enq.returnDate)}
                    </strong>{' '}
                    ({enq.tourDuration})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={enq.status}
                    onChange={(e) =>
                      void handleStatusChange(enq.id, e.target.value as EnquiryStatus)
                    }
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {ENQUIRY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <a
                    href={buildWhatsAppUrl(
                      enq.mobileNumber.length >= 10
                        ? `91${enq.mobileNumber.slice(-10)}`
                        : settings.whatsappNumber,
                      `Hello ${enq.customerName}, regarding your private group coach enquiry (${enq.startingLocation} to ${enq.destination}) with ${settings.companyName}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#128C7E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0E7367]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Reply
                  </a>
                  <Button size="sm" variant="danger" onClick={() => void handleDelete(enq.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {(enq.foodAndAccommodation || enq.additionalRequests) && (
                <div className="rounded-lg bg-[#F4F6F9] px-3 py-2 text-xs text-slate-700 space-y-1">
                  {enq.foodAndAccommodation && (
                    <p>
                      <strong>Food &amp; Stay:</strong> {enq.foodAndAccommodation}
                    </p>
                  )}
                  {enq.additionalRequests && (
                    <p>
                      <strong>Requests:</strong> {enq.additionalRequests}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* 8. Customer Management */
export const AdminCustomerManagement: React.FC = () => {
  const { fixedEnquiries, privateEnquiries, contactEnquiries } = useTravelData();
  const [search, setSearch] = useState('');

  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        mobile: string;
        email: string;
        history: Array<{
          id: string;
          kind: string;
          summary: string;
          date: string;
          status: EnquiryStatus;
        }>;
      }
    >();

    fixedEnquiries.forEach((e) => {
      const key = e.mobileNumber || e.email || e.customerName;
      const existing = map.get(key) ?? {
        key,
        name: e.customerName,
        mobile: e.mobileNumber,
        email: e.email,
        history: [],
      };
      existing.history.push({
        id: e.id,
        kind: 'Fixed Departure',
        summary: `${e.packageTitle} (${e.busPreference})`,
        date: e.travelDate,
        status: e.status,
      });
      map.set(key, existing);
    });

    privateEnquiries.forEach((e) => {
      const key = e.mobileNumber || e.email || e.customerName;
      const existing = map.get(key) ?? {
        key,
        name: e.customerName,
        mobile: e.mobileNumber,
        email: e.email,
        history: [],
      };
      existing.history.push({
        id: e.id,
        kind: 'Private Group',
        summary: `${e.startingLocation} → ${e.destination} (${e.passengerCount} pax, ${e.busPreference})`,
        date: e.journeyDate,
        status: e.status,
      });
      map.set(key, existing);
    });

    contactEnquiries.forEach((e) => {
      const key = e.mobileNumber || e.email || e.customerName;
      const existing = map.get(key) ?? {
        key,
        name: e.customerName,
        mobile: e.mobileNumber,
        email: e.email,
        history: [],
      };
      existing.history.push({
        id: e.referenceId || e.id,
        kind: 'Contact Enquiry',
        summary: e.subject || e.message.slice(0, 60),
        date: e.createdAt,
        status: e.status,
      });
      map.set(key, existing);
    });

    return Array.from(map.values()).filter(
      (c) =>
        !search.trim() ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.mobile.includes(search) ||
        c.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [fixedEnquiries, privateEnquiries, contactEnquiries, search]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Customer Management</h2>
        <p className="text-sm text-slate-600">
          Consolidated directory of customers and their MongoDB enquiry history.
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customer by name, phone, or email..."
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
        />
      </div>

      {customers.length === 0 ? (
        <EmptyState
          title="No customer records match"
          description="Customers are automatically listed here from enquiries saved in MongoDB."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {customers.map((cust) => (
            <div
              key={cust.key}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{cust.name}</h3>
                  <p className="text-xs text-slate-600">
                    Mobile: {cust.mobile}
                    {cust.email ? ` • Email: ${cust.email}` : ''}
                  </p>
                </div>
                <span className="rounded-full bg-[#0B1F3A] px-2.5 py-0.5 text-xs font-bold text-[#D4AF37]">
                  {cust.history.length} {cust.history.length === 1 ? 'Enquiry' : 'Enquiries'}
                </span>
              </div>

              <div className="space-y-2 border-t border-slate-100 pt-3">
                {cust.history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#F4F6F9] px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#0B1F3A]">
                        {item.kind} • {item.summary}
                      </p>
                      <p className="text-slate-500">
                        Ref: {item.id} • Date: {formatDateReadable(item.date)}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

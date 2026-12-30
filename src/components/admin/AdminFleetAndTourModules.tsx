import React, { useState } from 'react';
import {
  BusFront,
  Calendar,
  MapPin,
  Package,
  Plus,
  Trash2,
  ClipboardList,
  Users,
} from 'lucide-react';
import { useTravelData } from '../../context/TravelDataContext';
import type {
  BusTypeOption,
  Destination,
  DriverProfile,
  ItineraryDay,
  PackageFoodType,
  ScheduledTrip,
  TourPackage,
} from '../../types/travel';
import { calculateDurationFromDates, formatCurrencyINR, formatDateReadable } from '../../utils/whatsapp';
import { Button, ErrorAlert, StatusBadge } from '../common/UIComponents';
export { AdminBusManagement } from './bus/AdminBusManagementModule';

/* 1. Dashboard Overview */
export const AdminDashboardOverview: React.FC<{ onNavigateModule: (id: string) => void }> = ({
  onNavigateModule,
}) => {
  const {
    buses,
    packages,
    destinations,
    trips,
    upcomingTrips,
    fixedEnquiries,
    privateEnquiries,
    contactEnquiries,
    dashboardStats,
  } = useTravelData();

  const totalEnquiries =
    dashboardStats?.totalEnquiries ??
    fixedEnquiries.length + privateEnquiries.length + contactEnquiries.length;
  const newEnquiries =
    dashboardStats?.newEnquiries ??
    fixedEnquiries.filter((e) => e.status === 'New').length +
      privateEnquiries.filter((e) => e.status === 'New').length +
      contactEnquiries.filter((e) => e.status === 'New').length;

  const stats = [
    {
      label: 'Total Buses',
      value: dashboardStats?.totalBuses ?? buses.length,
      icon: BusFront,
      target: 'buses',
    },
    {
      label: 'Tour Packages',
      value: dashboardStats?.totalPackages ?? packages.length,
      icon: Package,
      target: 'packages',
    },
    {
      label: 'Destinations',
      value: dashboardStats?.totalDestinations ?? destinations.length,
      icon: MapPin,
      target: 'destinations',
    },
    {
      label: 'Scheduled Trips',
      value: dashboardStats?.totalTrips ?? trips.length + upcomingTrips.length,
      icon: Calendar,
      target: 'trips',
    },
    {
      label: 'Total Enquiries',
      value: totalEnquiries,
      sub: `${newEnquiries} New`,
      icon: ClipboardList,
      target: 'fixed-enquiries',
    },
  ];

  const recentContactAndFixed = [
    ...contactEnquiries.map((c) => ({
      id: c.id,
      ref: c.referenceId || c.id,
      name: c.customerName,
      detail: c.subject || c.message.slice(0, 50),
      status: c.status,
    })),
    ...fixedEnquiries.map((f) => ({
      id: f.id,
      ref: f.id,
      name: f.customerName,
      detail: `${f.packageTitle} (${f.travelDate})`,
      status: f.status,
    })),
  ].slice(0, 4);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Dashboard Overview</h2>
        <p className="text-sm text-slate-600">
          Live summary from MongoDB across fleet, tour packages, destinations, trips, and enquiries.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((st) => (
          <button
            key={st.label}
            type="button"
            onClick={() => onNavigateModule(st.target)}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:border-[#D4AF37] hover:shadow-md cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {st.label}
              </span>
              <st.icon className="h-5 w-5 text-[#D4AF37]" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-3xl font-bold text-[#0B1F3A]">{st.value}</span>
              {st.sub && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                  {st.sub}
                </span>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Recent Contact &amp; Booking Enquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigateModule('fixed-enquiries')}
              className="text-xs font-semibold text-[#B69121] hover:underline cursor-pointer"
            >
              Manage All →
            </button>
          </div>
          <div className="space-y-3">
            {recentContactAndFixed.length === 0 ? (
              <p className="text-xs text-slate-500">No enquiries recorded yet.</p>
            ) : (
              recentContactAndFixed.map((enq) => (
                <div
                  key={enq.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F6F9] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B1F3A]">
                      {enq.name} • <span className="font-mono text-slate-500">{enq.ref}</span>
                    </p>
                    <p className="text-slate-600 mt-0.5">{enq.detail}</p>
                  </div>
                  <StatusBadge status={enq.status} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              Recent Private Group Enquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigateModule('private-enquiries')}
              className="text-xs font-semibold text-[#B69121] hover:underline cursor-pointer"
            >
              Manage All →
            </button>
          </div>
          <div className="space-y-3">
            {privateEnquiries.length === 0 ? (
              <p className="text-xs text-slate-500">No private group enquiries yet.</p>
            ) : (
              privateEnquiries.slice(0, 4).map((enq) => (
                <div
                  key={enq.id}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F6F9] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B1F3A]">
                      {enq.customerName} •{' '}
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <Users className="h-3 w-3" /> {enq.passengerCount}
                      </span>
                    </p>
                    <p className="text-slate-600 mt-0.5">
                      {enq.startingLocation} → {enq.destination} ({enq.busPreference})
                    </p>
                  </div>
                  <StatusBadge status={enq.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 3. Package Management */
export const AdminPackageManagement: React.FC = () => {
  const { packages, destinations, addPackage, updatePackage, deletePackage } = useTravelData();
  const [editing, setEditing] = useState<TourPackage | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [title, setTitle] = useState('');
  const [destId, setDestId] = useState(destinations[0]?.id || '');
  const [durationDays, setDurationDays] = useState(2);
  const [durationLabel, setDurationLabel] = useState('2 Days / 1 Night');
  const [samplePrice, setSamplePrice] = useState(3000);
  const [busType, setBusType] = useState<BusTypeOption>('AC');
  const [departureDate, setDepartureDate] = useState('2027-02-01');
  const [returnDate, setReturnDate] = useState('2027-02-02');
  const [imageUrl, setImageUrl] = useState('/images/dest-ooty.jpg');
  const [highlightsText, setHighlightsText] = useState('');
  const [itineraryText, setItineraryText] = useState('');
  const [featured, setFeatured] = useState(true);
  const [foodAvailable, setFoodAvailable] = useState(true);
  const [foodType, setFoodType] = useState<PackageFoodType>('Both');
  const [vegFoodPrice, setVegFoodPrice] = useState(700);
  const [nonVegFoodPrice, setNonVegFoodPrice] = useState(1000);
  const [vegFoodDetails, setVegFoodDetails] = useState('');
  const [nonVegFoodDetails, setNonVegFoodDetails] = useState('');

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setDestId(destinations[0]?.id || '');
    setDurationDays(2);
    setDurationLabel('2 Days / 1 Night');
    setSamplePrice(3000);
    setBusType('AC');
    setDepartureDate('2027-02-01');
    setReturnDate('2027-02-02');
    setImageUrl('/images/dest-ooty.jpg');
    setHighlightsText('Ashok Leyland 54-Seat Coach, Perundurai Pickup');
    setItineraryText('Day 1: Perundurai Departure & Sightseeing\nDay 2: Local Attractions & Return');
    setFeatured(true);
    setFoodAvailable(true);
    setFoodType('Both');
    setVegFoodPrice(700);
    setNonVegFoodPrice(1000);
    setVegFoodDetails('South Indian Veg Breakfast, Lunch & Dinner');
    setNonVegFoodDetails('Veg Breakfast + Non-Veg Meals for Lunch & Dinner');
    setErrorMsg('');
    setShowForm(true);
  };

  const openEdit = (pkg: TourPackage) => {
    setEditing(pkg);
    setTitle(pkg.title);
    setDestId(pkg.destinationId || destinations[0]?.id || '');
    setDurationDays(pkg.durationDays);
    setDurationLabel(pkg.durationLabel);
    setSamplePrice(pkg.samplePricePerPerson ?? 0);
    setBusType(pkg.busType);
    setDepartureDate(pkg.departureDate);
    setReturnDate(pkg.returnDate);
    setImageUrl(pkg.imageUrl);
    setHighlightsText(pkg.highlights.join(', '));
    setItineraryText(
      pkg.itinerary.map((d) => `${d.title} | ${d.activities.join('; ')}`).join('\n')
    );
    setFeatured(pkg.featured);
    setFoodAvailable(Boolean(pkg.foodAvailable));
    setFoodType(pkg.foodType || 'Both');
    setVegFoodPrice(pkg.vegFoodPrice ?? 0);
    setNonVegFoodPrice(pkg.nonVegFoodPrice ?? 0);
    setVegFoodDetails(pkg.vegFoodDetails || '');
    setNonVegFoodDetails(pkg.nonVegFoodDetails || '');
    setErrorMsg('');
    setShowForm(true);
  };

  const handleDateRangeChange = (nextDeparture: string, nextReturn: string) => {
    setDepartureDate(nextDeparture);
    setReturnDate(nextReturn);
    const calculated = calculateDurationFromDates(nextDeparture, nextReturn);
    if (calculated) {
      setDurationDays(calculated.durationDays);
      setDurationLabel(calculated.durationLabel);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (departureDate && returnDate && returnDate < departureDate) {
      setErrorMsg('Return date cannot be earlier than departure date.');
      return;
    }

    const effectiveDestId = destId || destinations[0]?.id || '';
    const matchedDest = destinations.find((d) => d.id === effectiveDestId);
    const parsedItinerary: ItineraryDay[] = itineraryText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const [dayTitle, actPart] = line.split('|');
        return {
          day: idx + 1,
          title: (dayTitle || `Day ${idx + 1}`).trim(),
          activities: actPart
            ? actPart
                .split(';')
                .map((a) => a.trim())
                .filter(Boolean)
            : ['Sightseeing and coach travel'],
        };
      });

    const payload: Omit<TourPackage, 'id'> = {
      title: title.trim(),
      destinationId: effectiveDestId,
      destinationName: matchedDest?.name || 'Ooty',
      durationDays,
      durationLabel: durationLabel.trim(),
      samplePricePerPerson: samplePrice > 0 ? samplePrice : null,
      priceNote: 'Sample preview estimate — Request quote via enquiry',
      busType,
      departureDate,
      returnDate,
      imageUrl: imageUrl.trim() || matchedDest?.imageUrl || '/images/dest-ooty.jpg',
      highlights: highlightsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      itinerary: parsedItinerary,
      featured,
      foodAvailable,
      foodType,
      vegFoodPrice: foodAvailable && (foodType === 'Veg' || foodType === 'Both') ? Math.max(0, Number(vegFoodPrice) || 0) : 0,
      nonVegFoodPrice: foodAvailable && (foodType === 'Non-Veg' || foodType === 'Both') ? Math.max(0, Number(nonVegFoodPrice) || 0) : 0,
      vegFoodDetails: foodAvailable && (foodType === 'Veg' || foodType === 'Both') ? vegFoodDetails.trim() : '',
      nonVegFoodDetails: foodAvailable && (foodType === 'Non-Veg' || foodType === 'Both') ? nonVegFoodDetails.trim() : '',
      isSamplePreview: false,
    };

    setSaving(true);
    try {
      if (editing) {
        await updatePackage({ ...editing, ...payload });
      } else {
        await addPackage(payload);
      }
      setShowForm(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save tour package.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this tour package from MongoDB?')) return;
    setErrorMsg('');
    try {
      await deletePackage(id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete package.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Package Management</h2>
          <p className="text-sm text-slate-600">
            Add, edit, or delete tour packages, indicative prices, durations, images, and
            itineraries.
          </p>
        </div>
        <Button onClick={openNew} variant="gold">
          <Plus className="h-4 w-4" /> Add Tour Package
        </Button>
      </div>

      {errorMsg && <ErrorAlert message={errorMsg} onDismiss={() => setErrorMsg('')} />}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#D4AF37] bg-white p-6 shadow-sm space-y-4 text-sm"
        >
          <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
            {editing ? 'Edit Tour Package' : 'Create Tour Package'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Package Title *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Destination *</label>
              <select
                value={destId || destinations[0]?.id || ''}
                onChange={(e) => setDestId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Bus Type</label>
              <select
                value={busType}
                onChange={(e) => setBusType(e.target.value as BusTypeOption)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="AC">AC</option>
                <option value="Non-AC">Non-AC</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Duration Days</label>
              <input
                type="number"
                min={1}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Duration Label</label>
              <input
                type="text"
                value={durationLabel}
                onChange={(e) => setDurationLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Sample Estimate (INR)</label>
              <input
                type="number"
                min={0}
                value={samplePrice}
                onChange={(e) => setSamplePrice(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Image URL</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold mb-1">Departure Date</label>
              <input
                type="date"
                value={departureDate}
                onChange={(e) => handleDateRangeChange(e.target.value, returnDate)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Return Date</label>
              <input
                type="date"
                min={departureDate || undefined}
                value={returnDate}
                onChange={(e) => handleDateRangeChange(departureDate, e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <label className="flex items-center gap-2 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span className="text-xs font-semibold">Featured Package</span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Highlights (comma-separated)
            </label>
            <input
              type="text"
              value={highlightsText}
              onChange={(e) => setHighlightsText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Day-Wise Itinerary (one day per line: `Day Title | Activity 1; Activity 2`)
            </label>
            <textarea
              rows={3}
              value={itineraryText}
              onChange={(e) => setItineraryText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          {/* Optional Food Add-on Configuration */}
          <div className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-base font-bold text-[#0B1F3A]">
                Optional Food Add-on Configuration
              </h4>
              <span className="text-xs text-slate-500">
                Configure Veg / Non-Veg options per package
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Food Availability</label>
                <select
                  value={foodAvailable ? 'Yes' : 'No'}
                  onChange={(e) => setFoodAvailable(e.target.value === 'Yes')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              {foodAvailable && (
                <>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Food Type</label>
                    <select
                      value={foodType}
                      onChange={(e) => setFoodType(e.target.value as PackageFoodType)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    >
                      <option value="Veg">Veg</option>
                      <option value="Non-Veg">Non-Veg</option>
                      <option value="Both">Both</option>
                    </select>
                  </div>

                  {(foodType === 'Veg' || foodType === 'Both') && (
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Veg Food Add-on Price / Person (INR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={vegFoodPrice}
                        onChange={(e) => setVegFoodPrice(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                      />
                    </div>
                  )}

                  {(foodType === 'Non-Veg' || foodType === 'Both') && (
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Non-Veg Food Add-on Price / Person (INR)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={nonVegFoodPrice}
                        onChange={(e) => setNonVegFoodPrice(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            {foodAvailable && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(foodType === 'Veg' || foodType === 'Both') && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">Veg Food Details</label>
                    <input
                      type="text"
                      value={vegFoodDetails}
                      onChange={(e) => setVegFoodDetails(e.target.value)}
                      placeholder="e.g., South Indian Veg Breakfast, Lunch & Dinner"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </div>
                )}

                {(foodType === 'Non-Veg' || foodType === 'Both') && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">Non-Veg Food Details</label>
                    <input
                      type="text"
                      value={nonVegFoodDetails}
                      onChange={(e) => setNonVegFoodDetails(e.target.value)}
                      placeholder="e.g., Veg Breakfast + Chicken/Mutton/Egg Meals"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Package' : 'Save Package'}
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F4F6F9] text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Package</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Bus</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Estimate</th>
              <th className="px-4 py-3">Food Add-on</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {packages.map((pkg) => (
              <tr key={pkg.id} className="hover:bg-[#F4F6F9]/60">
                <td className="px-4 py-3 font-semibold text-[#0B1F3A]">{pkg.title}</td>
                <td className="px-4 py-3">{pkg.destinationName}</td>
                <td className="px-4 py-3">{pkg.durationLabel}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={pkg.busType} />
                </td>
                <td className="px-4 py-3 text-xs">
                  {formatDateReadable(pkg.departureDate)} → {formatDateReadable(pkg.returnDate)}
                </td>
                <td className="px-4 py-3 font-semibold">
                  {pkg.samplePricePerPerson
                    ? formatCurrencyINR(pkg.samplePricePerPerson)
                    : 'On Enquiry'}
                </td>
                <td className="px-4 py-3 text-xs">
                  {!pkg.foodAvailable ? (
                    <span className="text-slate-400">No</span>
                  ) : (
                    <div className="space-y-0.5">
                      <span className="font-semibold text-[#0B1F3A]">{pkg.foodType || 'Both'}</span>
                      {(pkg.foodType === 'Veg' || pkg.foodType === 'Both') && (
                        <div className="text-emerald-700">
                          Veg: {formatCurrencyINR(pkg.vegFoodPrice ?? 0)}
                        </div>
                      )}
                      {(pkg.foodType === 'Non-Veg' || pkg.foodType === 'Both') && (
                        <div className="text-amber-700">
                          Non-Veg: {formatCurrencyINR(pkg.nonVegFoodPrice ?? 0)}
                        </div>
                      )}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <Button size="sm" variant="outline" onClick={() => openEdit(pkg)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => void handleDelete(pkg.id)}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* 4. Destination Management */
export const AdminDestinationManagement: React.FC = () => {
  const { destinations, addDestination, updateDestination, deleteDestination } = useTravelData();
  const [editing, setEditing] = useState<Destination | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [name, setName] = useState('');
  const [region, setRegion] = useState('Tamil Nadu');
  const [tagline, setTagline] = useState('');
  const [bestTime, setBestTime] = useState('October to May');
  const [description, setDescription] = useState('');
  const [attractionsText, setAttractionsText] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/dest-ooty.jpg');

  const openNew = () => {
    setEditing(null);
    setName('');
    setRegion('Tamil Nadu');
    setTagline('');
    setBestTime('October to May');
    setDescription('');
    setAttractionsText('');
    setImageUrl('/images/dest-ooty.jpg');
    setErrorMsg('');
    setShowForm(true);
  };

  const openEdit = (d: Destination) => {
    setEditing(d);
    setName(d.name);
    setRegion(d.region);
    setTagline(d.tagline);
    setBestTime(d.bestTimeToVisit);
    setDescription(d.description);
    setAttractionsText(d.attractions.join(', '));
    setImageUrl(d.imageUrl);
    setErrorMsg('');
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSaving(true);
    const payload = {
      name: name.trim(),
      region: region.trim(),
      tagline: tagline.trim(),
      bestTimeToVisit: bestTime.trim(),
      description: description.trim(),
      attractions: attractionsText
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      imageUrl: imageUrl.trim() || '/images/dest-ooty.jpg',
      isSamplePreview: false,
    };
    try {
      if (editing) {
        await updateDestination({ ...editing, ...payload });
      } else {
        await addDestination(payload);
      }
      setShowForm(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save destination.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this destination from MongoDB?')) return;
    setErrorMsg('');
    try {
      await deleteDestination(id);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete destination.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">Destination Management</h2>
          <p className="text-sm text-slate-600">
            Manage destination profiles, images, and key tourist attractions.
          </p>
        </div>
        <Button onClick={openNew} variant="gold">
          <Plus className="h-4 w-4" /> Add Destination
        </Button>
      </div>

      {errorMsg && <ErrorAlert message={errorMsg} onDismiss={() => setErrorMsg('')} />}

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#D4AF37] bg-white p-6 shadow-sm space-y-4 text-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Destination Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Region / State *</label>
              <input
                type="text"
                required
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Best Time to Visit</label>
              <input
                type="text"
                value={bestTime}
                onChange={(e) => setBestTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Image Path / URL</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Tourist Attractions (comma-separated)
            </label>
            <input
              type="text"
              value={attractionsText}
              onChange={(e) => setAttractionsText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update Destination' : 'Save Destination'}
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {destinations.map((dest) => (
          <div
            key={dest.id}
            className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div>
              <img src={dest.imageUrl} alt={dest.name} className="h-40 w-full object-cover" />
              <div className="p-4 space-y-2">
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">{dest.name}</h3>
                <p className="text-xs font-medium text-[#B69121]">{dest.region}</p>
                <p className="text-xs text-slate-600 line-clamp-2">{dest.description}</p>
                <p className="text-[11px] text-slate-500">
                  Attractions: {dest.attractions.join(', ')}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-100 p-3">
              <Button size="sm" variant="outline" onClick={() => openEdit(dest)}>
                Edit
              </Button>
              <Button size="sm" variant="danger" onClick={() => void handleDelete(dest.id)}>
                Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* 5. Active Trips & Upcoming Trips Management */
export const AdminActiveTripsManagement: React.FC = () => {
  const {
    trips,
    upcomingTrips,
    packages,
    buses,
    drivers,
    addTrip,
    updateTrip,
    deleteTrip,
    addUpcomingTrip,
    updateUpcomingTrip,
    deleteUpcomingTrip,
  } = useTravelData();

  const [pkgId, setPkgId] = useState('');
  const [busId, setBusId] = useState('');
  const [driverId, setDriverId] = useState('');
  const [departureDate, setDepartureDate] = useState('2027-02-06');
  const [returnDate, setReturnDate] = useState('2027-02-08');
  const [departureTime, setDepartureTime] = useState('06:00 AM');
  const [pickupLocation, setPickupLocation] = useState('Perundurai Bus Stand');
  const [status, setStatus] = useState<ScheduledTrip['status']>('Open for Enquiry');
  const [tripError, setTripError] = useState('');
  const [savingTrip, setSavingTrip] = useState(false);

  const activePkgId = pkgId || packages[0]?.id || '';
  const activeBusId = busId || buses[0]?.id || '';

  const handleAddTrip = async (e: React.FormEvent, asUpcoming = false) => {
    e.preventDefault();
    setTripError('');
    const pkg = packages.find((p) => p.id === activePkgId);
    const bus = buses.find((b) => b.id === activeBusId);
    const drv = drivers.find((d) => d.id === driverId);
    if (!pkg || !bus) {
      setTripError('Please select a valid tour package and bus.');
      return;
    }

    setSavingTrip(true);
    try {
      const payload = {
        packageId: pkg.id,
        packageTitle: pkg.title,
        destinationName: pkg.destinationName,
        busId: bus.id,
        busName: bus.name,
        busType: bus.climateType,
        driverId: drv?.id || '',
        driverName: drv?.name || '',
        departureTime: departureTime.trim(),
        departureDate,
        returnDate,
        pickupLocation: pickupLocation.trim(),
        status,
        isSamplePreview: false,
      };
      if (asUpcoming) {
        await addUpcomingTrip(payload);
      } else {
        await addTrip(payload);
      }
    } catch (err) {
      setTripError(err instanceof Error ? err.message : 'Failed to schedule trip.');
    } finally {
      setSavingTrip(false);
    }
  };

  const handleDeleteTrip = async (id: string, isUpcoming = false) => {
    if (!window.confirm('Delete this scheduled trip from MongoDB?')) return;
    setTripError('');
    try {
      if (isUpcoming) {
        await deleteUpcomingTrip(id);
      } else {
        await deleteTrip(id);
      }
    } catch (err) {
      setTripError(err instanceof Error ? err.message : 'Failed to delete trip.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Active &amp; Upcoming Trips Management
        </h2>
        <p className="text-sm text-slate-600">
          Schedule active or upcoming coach departures and assign buses and drivers.
        </p>
      </div>

      {tripError && <ErrorAlert message={tripError} onDismiss={() => setTripError('')} />}

      <form
        onSubmit={(e) => void handleAddTrip(e, false)}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 text-sm"
      >
        <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Schedule New Trip</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Tour Package *</label>
            <select
              value={activePkgId}
              onChange={(e) => setPkgId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Assign Bus *</label>
            <select
              value={activeBusId}
              onChange={(e) => setBusId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {buses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.climateType})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Assign Driver</label>
            <select
              value={driverId}
              onChange={(e) => setDriverId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="">Select Driver (Optional)</option>
              {drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Pickup Point</label>
            <input
              type="text"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Departure Date</label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Return Date</label>
            <input
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Departure Time</label>
            <input
              type="text"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ScheduledTrip['status'])}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              <option value="Open for Enquiry">Open for Enquiry</option>
              <option value="Scheduled">Scheduled</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="gold" disabled={savingTrip}>
              <Plus className="h-4 w-4" /> Active
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={savingTrip}
              onClick={(e) => void handleAddTrip(e, true)}
            >
              + Upcoming
            </Button>
          </div>
        </div>
      </form>

      {/* Active Trips Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-3 font-display font-bold text-[#0B1F3A]">
          Active Trips ({trips.length})
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F4F6F9] text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Package</th>
              <th className="px-4 py-3">Assigned Coach &amp; Driver</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Pickup</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {trips.map((trip) => (
              <tr key={trip.id}>
                <td className="px-4 py-3 font-semibold text-[#0B1F3A]">{trip.packageTitle}</td>
                <td className="px-4 py-3">
                  <div>
                    {trip.busName} <StatusBadge status={trip.busType} />
                  </div>
                  {trip.driverName && (
                    <p className="text-[11px] text-slate-500 mt-0.5">Driver: {trip.driverName}</p>
                  )}
                </td>
                <td className="px-4 py-3 text-xs">
                  {formatDateReadable(trip.departureDate)} → {formatDateReadable(trip.returnDate)}
                </td>
                <td className="px-4 py-3 text-xs">{trip.pickupLocation}</td>
                <td className="px-4 py-3">
                  <select
                    value={trip.status}
                    onChange={(e) =>
                      void updateTrip({
                        ...trip,
                        status: e.target.value as ScheduledTrip['status'],
                      })
                    }
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                  >
                    <option value="Open for Enquiry">Open for Enquiry</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => void handleDeleteTrip(trip.id, false)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Upcoming Trips Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-3 font-display font-bold text-[#0B1F3A]">
          Upcoming Trips ({upcomingTrips.length})
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#F4F6F9] text-xs uppercase text-slate-600">
            <tr>
              <th className="px-4 py-3">Package</th>
              <th className="px-4 py-3">Assigned Coach</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Pickup</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {upcomingTrips.map((trip) => (
              <tr key={trip.id}>
                <td className="px-4 py-3 font-semibold text-[#0B1F3A]">{trip.packageTitle}</td>
                <td className="px-4 py-3">
                  {trip.busName} <StatusBadge status={trip.busType} />
                </td>
                <td className="px-4 py-3 text-xs">
                  {formatDateReadable(trip.departureDate)} → {formatDateReadable(trip.returnDate)}
                </td>
                <td className="px-4 py-3 text-xs">{trip.pickupLocation}</td>
                <td className="px-4 py-3">
                  <select
                    value={trip.status}
                    onChange={(e) =>
                      void updateUpcomingTrip({
                        ...trip,
                        status: e.target.value as ScheduledTrip['status'],
                      })
                    }
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                  >
                    <option value="Open for Enquiry">Open for Enquiry</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Completed">Completed</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => void handleDeleteTrip(trip.id, true)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
};

/* 6. Driver Details Management */
export const AdminDriverManagement: React.FC = () => {
  const { buses, drivers, addDriver, updateDriver, deleteDriver } = useTravelData();

  const [driverName, setDriverName] = useState('');
  const [driverRole, setDriverRole] = useState('Tourist Coach Driver');
  const [driverLicense, setDriverLicense] = useState('Heavy Passenger Vehicle (HPV) Badge');
  const [driverBusId, setDriverBusId] = useState('');
  const [driverRoutes, setDriverRoutes] = useState('Ooty, Kodaikanal, Munnar');
  const [driverLangs, setDriverLangs] = useState('Tamil, English');
  const [driverStatus, setDriverStatus] = useState<DriverProfile['status']>('Available');
  const [driverError, setDriverError] = useState('');
  const [savingDriver, setSavingDriver] = useState(false);

  const activeDriverBusId = driverBusId || buses[0]?.id || '';

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName.trim()) return;
    setDriverError('');
    setSavingDriver(true);
    const bus = buses.find((b) => b.id === activeDriverBusId);
    try {
      await addDriver({
        name: driverName.trim(),
        role: driverRole.trim(),
        licenseType: driverLicense.trim(),
        assignedBusId: bus?.id || '',
        assignedBusName: bus?.name || 'Ashok Leyland Tourist Coach',
        routeSpecialty: driverRoutes.trim(),
        languages: driverLangs.trim(),
        status: driverStatus,
        isSamplePreview: false,
      });
      setDriverName('');
    } catch (err) {
      setDriverError(err instanceof Error ? err.message : 'Failed to add driver.');
    } finally {
      setSavingDriver(false);
    }
  };

  const handleDeleteDriver = async (id: string) => {
    if (!window.confirm('Delete this driver profile from MongoDB?')) return;
    setDriverError('');
    try {
      await deleteDriver(id);
    } catch (err) {
      setDriverError(err instanceof Error ? err.message : 'Failed to delete driver.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
          Drivers Management
        </h2>
        <p className="text-sm text-slate-600">
          Add, update, and manage tourist coach driver profiles, license details, and coach
          assignments.
        </p>
      </div>

      {driverError && <ErrorAlert message={driverError} onDismiss={() => setDriverError('')} />}

      <form
        onSubmit={handleAddDriver}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4 text-sm"
      >
        <h3 className="font-display text-lg font-bold text-[#0B1F3A]">Add Driver Profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Driver Name *</label>
            <input
              type="text"
              required
              value={driverName}
              onChange={(e) => setDriverName(e.target.value)}
              placeholder="Enter driver name"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Role</label>
            <input
              type="text"
              value={driverRole}
              onChange={(e) => setDriverRole(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Assigned Coach</label>
            <select
              value={activeDriverBusId}
              onChange={(e) => setDriverBusId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {buses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">License Category</label>
            <input
              type="text"
              value={driverLicense}
              onChange={(e) => setDriverLicense(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Route Specialty</label>
            <input
              type="text"
              value={driverRoutes}
              onChange={(e) => setDriverRoutes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Languages</label>
            <input
              type="text"
              value={driverLangs}
              onChange={(e) => setDriverLangs(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="flex gap-2 items-center">
            <select
              value={driverStatus}
              onChange={(e) => setDriverStatus(e.target.value as DriverProfile['status'])}
              className="rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="Available">Available</option>
              <option value="On Trip">On Trip</option>
              <option value="Off Duty">Off Duty</option>
            </select>
            <Button type="submit" variant="gold" disabled={savingDriver}>
              <Plus className="h-4 w-4" /> {savingDriver ? 'Saving...' : 'Add Driver'}
            </Button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {drivers.map((drv) => (
          <div
            key={drv.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div>
              <p className="font-bold text-[#0B1F3A]">{drv.name}</p>
              <p className="text-xs text-slate-600">
                {drv.role} • {drv.assignedBusName}
              </p>
              <p className="text-[11px] text-slate-500">
                {drv.routeSpecialty} • {drv.languages}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={drv.status}
                onChange={(e) =>
                  void updateDriver({
                    ...drv,
                    status: e.target.value as DriverProfile['status'],
                  })
                }
                className="rounded-md border border-slate-300 px-2 py-1 text-xs"
              >
                <option value="Available">Available</option>
                <option value="On Trip">On Trip</option>
                <option value="Off Duty">Off Duty</option>
              </select>
              <Button size="sm" variant="danger" onClick={() => void handleDeleteDriver(drv.id)}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

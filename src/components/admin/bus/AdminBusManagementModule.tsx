import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  BusFront,
  CheckCircle2,
  ClipboardCheck,
  Edit2,
  Eye,
  FileBadge,
  Filter,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  Wrench,
} from 'lucide-react';
import { useTravelData } from '../../../context/TravelDataContext';
import type { Bus, BusStatusOption, BusTypeOption } from '../../../types/travel';
import {
  collectFleetAlerts,
  computeClientFleetSummary,
  evaluateExpiryDate,
  getUpcomingServiceEvaluation,
  getWorstPermitEvaluation,
  normalizeBusDisplayStatus,
} from '../../../utils/busCompliance';
import { formatDateReadable } from '../../../utils/whatsapp';
import { Button, EmptyState, ErrorAlert, StatusBadge } from '../../common/UIComponents';
import { BusDetailTabsModal, type BusDetailTabKey } from './BusDetailTabsModal';

export const AdminBusManagement: React.FC = () => {
  const { buses, addBus, updateBus, deleteBus } = useTravelData();

  // Add/Edit Basic Bus Form State
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Bus | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [registrationCode, setRegistrationCode] = useState('');
  const [name, setName] = useState('');
  const [busType, setBusType] = useState('Tourist Coach');
  const [manufacturer, setManufacturer] = useState('Ashok Leyland');
  const [seatingCapacity, setSeatingCapacity] = useState<number>(54);
  const [climateType, setClimateType] = useState<BusTypeOption>('AC');
  const [chassisNumber, setChassisNumber] = useState('');
  const [engineNumber, setEngineNumber] = useState('');
  const [manufacturingYear, setManufacturingYear] = useState('');
  const [registrationDate, setRegistrationDate] = useState('');
  const [status, setStatus] = useState<BusStatusOption>('Active');
  const [facilitiesText, setFacilitiesText] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/bus-ac-coach.jpg');
  const [description, setDescription] = useState('');

  // Bus Detail Tabs Modal State
  const [detailBusId, setDetailBusId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<BusDetailTabKey>('basic');

  // Centralized Alerts View Mode
  const [alertFilter, setAlertFilter] = useState<'attention' | 'all'>('attention');

  // Search & Compliance Filters
  const [searchReg, setSearchReg] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive' | 'Under Maintenance'>('All');
  const [fcFilter, setFcFilter] = useState<'All' | 'Valid' | 'Expiring Soon' | 'Expired' | 'Not Added'>('All');
  const [insuranceFilter, setInsuranceFilter] = useState<'All' | 'Valid' | 'Expiring Soon' | 'Expired' | 'Not Added'>('All');
  const [permitFilter, setPermitFilter] = useState<'All' | 'Valid' | 'Expiring Soon' | 'Expired' | 'Not Added'>('All');
  const [serviceFilter, setServiceFilter] = useState<'All' | 'Due Soon' | 'Overdue' | 'Scheduled' | 'Not Added'>('All');

  const summary = useMemo(() => computeClientFleetSummary(buses), [buses]);
  const allAlerts = useMemo(() => collectFleetAlerts(buses), [buses]);
  const visibleAlerts = useMemo(
    () =>
      alertFilter === 'attention'
        ? allAlerts.filter((a) => a.level === 'red' || a.level === 'yellow')
        : allAlerts,
    [allAlerts, alertFilter]
  );

  const selectedBusForModal = useMemo(
    () => buses.find((b) => b.id === detailBusId) || null,
    [buses, detailBusId]
  );

  const filteredBuses = useMemo(() => {
    return buses.filter((bus) => {
      const q = searchReg.trim().toLowerCase();
      const matchesSearch =
        !q ||
        bus.registrationCode.toLowerCase().includes(q) ||
        bus.name.toLowerCase().includes(q);

      const normStatus = normalizeBusDisplayStatus(bus.status);
      const matchesStatus = statusFilter === 'All' || normStatus === statusFilter;

      const fcStatus = evaluateExpiryDate(bus.fcDetails?.expiryDate).status;
      const matchesFc = fcFilter === 'All' || fcStatus === fcFilter;

      const insStatus = evaluateExpiryDate(bus.insuranceDetails?.expiryDate).status;
      const matchesIns = insuranceFilter === 'All' || insStatus === insuranceFilter;

      const permStatus = getWorstPermitEvaluation(bus.permits).status;
      const matchesPerm = permitFilter === 'All' || permStatus === permitFilter;

      const srvBucket = getUpcomingServiceEvaluation(bus.serviceHistory).bucket;
      const matchesSrv = serviceFilter === 'All' || srvBucket === serviceFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesFc &&
        matchesIns &&
        matchesPerm &&
        matchesSrv
      );
    });
  }, [buses, searchReg, statusFilter, fcFilter, insuranceFilter, permitFilter, serviceFilter]);

  const openNew = () => {
    setEditing(null);
    setRegistrationCode('');
    setName('');
    setBusType('Tourist Coach');
    setManufacturer('Ashok Leyland');
    setSeatingCapacity(54);
    setClimateType('AC');
    setChassisNumber('');
    setEngineNumber('');
    setManufacturingYear('');
    setRegistrationDate('');
    setStatus('Active');
    setFacilitiesText('Air Conditioning, 54 Push-Back Seats, Luggage Bay, PA Audio');
    setImageUrl('/images/bus-ac-coach.jpg');
    setDescription('Ashok Leyland 54-seat Tourist Coach.');
    setErrorMsg('');
    setShowForm(true);
  };

  const openEdit = (bus: Bus) => {
    setEditing(bus);
    setRegistrationCode(bus.registrationCode);
    setName(bus.name);
    setBusType(bus.busType || 'Tourist Coach');
    setManufacturer(bus.manufacturer || 'Ashok Leyland');
    setSeatingCapacity(bus.seatingCapacity || 54);
    setClimateType(bus.climateType);
    setChassisNumber(bus.chassisNumber || '');
    setEngineNumber(bus.engineNumber || '');
    setManufacturingYear(bus.manufacturingYear ? String(bus.manufacturingYear) : '');
    setRegistrationDate(bus.registrationDate || '');
    setStatus(normalizeBusDisplayStatus(bus.status));
    setFacilitiesText((bus.facilities || []).join(', '));
    setImageUrl(bus.imageUrl || '/images/bus-ac-coach.jpg');
    setDescription(bus.description || '');
    setErrorMsg('');
    setShowForm(true);
  };

  const openBusTab = (busId: string, tab: BusDetailTabKey) => {
    setDetailBusId(busId);
    setDetailTab(tab);
  };

  const handleSaveBus = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!registrationCode.trim() || !name.trim()) {
      setErrorMsg('Bus Registration Number and Bus Name / Number are required.');
      return;
    }
    if (seatingCapacity < 1) {
      setErrorMsg('Total Seating Capacity must be at least 1.');
      return;
    }
    const parsedYear = manufacturingYear.trim() ? Number(manufacturingYear) : null;
    if (parsedYear !== null && (parsedYear < 1980 || parsedYear > 2100)) {
      setErrorMsg('Manufacturing Year must be between 1980 and 2100.');
      return;
    }

    setSaving(true);
    const payload = {
      name: name.trim(),
      registrationCode: registrationCode.trim(),
      manufacturer: manufacturer.trim() || 'Ashok Leyland',
      busType: busType.trim() || 'Tourist Coach',
      seatingCapacity: Number(seatingCapacity) || 54,
      climateType,
      chassisNumber: chassisNumber.trim(),
      engineNumber: engineNumber.trim(),
      manufacturingYear: parsedYear,
      registrationDate,
      facilities: facilitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl: imageUrl.trim() || '/images/bus-ac-coach.jpg',
      status,
      description: description.trim(),
      isSamplePreview: false,
    };

    try {
      if (editing) {
        await updateBus({ ...editing, ...payload });
      } else {
        await addBus(payload);
      }
      setShowForm(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save bus details.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBus = async (id: string) => {
    if (
      !window.confirm(
        'Delete this bus and all linked certificates, permits, and service records from MongoDB?'
      )
    ) {
      return;
    }
    setErrorMsg('');
    try {
      await deleteBus(id);
      if (detailBusId === id) setDetailBusId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete bus.');
    }
  };

  const resetFilters = () => {
    setSearchReg('');
    setStatusFilter('All');
    setFcFilter('All');
    setInsuranceFilter('All');
    setPermitFilter('All');
    setServiceFilter('All');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0B1F3A]">
            Bus Fleet, Compliance &amp; Maintenance Management
          </h2>
          <p className="text-sm text-slate-600">
            Manage bus registration records, FC, insurance, permits, road tax, PUC, servicing, and
            tyre/battery history in MongoDB.
          </p>
        </div>
        <Button onClick={openNew} variant="gold">
          <Plus className="h-4 w-4" /> Add New Bus
        </Button>
      </div>

      {errorMsg && <ErrorAlert message={errorMsg} onDismiss={() => setErrorMsg('')} />}

      {/* 9. Bus Management Dashboard Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          {
            label: 'Total Buses',
            value: summary.totalBuses,
            tone: 'border-slate-200 bg-white text-[#0B1F3A]',
            icon: BusFront,
          },
          {
            label: 'Active Buses',
            value: summary.activeBuses,
            tone: 'border-emerald-200 bg-emerald-50/70 text-emerald-900',
            icon: CheckCircle2,
          },
          {
            label: 'Inactive Buses',
            value: summary.inactiveBuses,
            tone: 'border-slate-200 bg-slate-100/80 text-slate-800',
            icon: BusFront,
          },
          {
            label: 'Under Maintenance',
            value: summary.underMaintenanceBuses,
            tone: 'border-rose-200 bg-rose-50/70 text-rose-900',
            icon: Wrench,
          },
          {
            label: 'FC Expiring Soon',
            value: summary.fcExpiringSoon,
            tone:
              summary.fcExpiringSoon > 0
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-[#0B1F3A]',
            icon: ClipboardCheck,
          },
          {
            label: 'Insurance Expiring',
            value: summary.insuranceExpiringSoon,
            tone:
              summary.insuranceExpiringSoon > 0
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-[#0B1F3A]',
            icon: ShieldCheck,
          },
          {
            label: 'Permit Expiring',
            value: summary.permitExpiringSoon,
            tone:
              summary.permitExpiringSoon > 0
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-[#0B1F3A]',
            icon: FileBadge,
          },
          {
            label: 'Upcoming Service',
            value: summary.upcomingServiceDue,
            tone:
              summary.upcomingServiceDue > 0
                ? 'border-amber-300 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-white text-[#0B1F3A]',
            icon: Wrench,
          },
        ].map((card) => (
          <div
            key={card.label}
            className={`rounded-2xl border p-3.5 shadow-sm flex flex-col justify-between ${card.tone}`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wide opacity-80">
                {card.label}
              </span>
              <card.icon className="h-4 w-4 text-[#D4AF37] shrink-0" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      {/* 10. Centralized Alerts and Notifications */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-[#D4AF37]">
              <BellRing className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                Fleet Compliance &amp; Service Alerts
              </h3>
              <p className="text-xs text-slate-500">
                Tracks FC, Insurance, Permits, PUC, Road Tax, Service Due &amp; Battery Warranty.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-600" /> Valid / Completed
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> Expiring Soon
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 font-semibold text-rose-800">
              <span className="h-2 w-2 rounded-full bg-rose-600" /> Expired / Overdue
            </span>

            <select
              value={alertFilter}
              onChange={(e) => setAlertFilter(e.target.value as 'attention' | 'all')}
              className="rounded-lg border border-slate-300 bg-[#F4F6F9] px-2.5 py-1 font-semibold text-[#0B1F3A]"
            >
              <option value="attention">
                Action Required ({allAlerts.filter((a) => a.level !== 'green').length})
              </option>
              <option value="all">All Tracked Items ({allAlerts.length})</option>
            </select>
          </div>
        </div>

        {visibleAlerts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-[#F4F6F9] px-4 py-4 text-xs text-slate-600">
            {allAlerts.length === 0
              ? 'No expiry dates or service schedules logged yet. Click "Manage Details & Docs" on any bus below to add FC, Insurance, Permits, Road Tax, PUC, or Service dates.'
              : 'All currently tracked certificates, permits, taxes, and services are valid with more than 30 days remaining.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
            {visibleAlerts.map((alert) => {
              const cardColors =
                alert.level === 'red'
                  ? 'border-rose-200 bg-rose-50/70 text-rose-950'
                  : alert.level === 'yellow'
                  ? 'border-amber-200 bg-amber-50/70 text-amber-950'
                  : 'border-emerald-200 bg-emerald-50/60 text-emerald-950';
              const pillColors =
                alert.level === 'red'
                  ? 'bg-rose-600 text-white'
                  : alert.level === 'yellow'
                  ? 'bg-amber-500 text-[#0B1F3A]'
                  : 'bg-emerald-600 text-white';

              return (
                <div
                  key={alert.id}
                  className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-xs ${cardColors}`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${pillColors}`}>
                        {alert.badgeText}
                      </span>
                      <span className="font-mono font-bold text-[11px]">{alert.busReg}</span>
                    </div>
                    <p className="font-bold text-[#0B1F3A] truncate">{alert.category}</p>
                    <p className="text-[11px] opacity-85 truncate">
                      {alert.title} • Due: {formatDateReadable(alert.dueDate)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBusTab(alert.busId, alert.tab)}
                    className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0B1F3A] border border-slate-200 hover:border-[#D4AF37] cursor-pointer"
                  >
                    Open
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Basic Bus Details Form */}
      {showForm && (
        <form
          onSubmit={handleSaveBus}
          className="rounded-2xl border-2 border-[#D4AF37] bg-white p-6 shadow-md space-y-4 text-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
              {editing ? `Edit Bus — ${editing.registrationCode}` : 'Add New Ashok Leyland Tourist Coach'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Bus Registration Number *
              </label>
              <input
                type="text"
                required
                value={registrationCode}
                onChange={(e) => setRegistrationCode(e.target.value)}
                placeholder="e.g., TN-56-AB-1234"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Bus Name / Bus Number *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Kongu Raja Executive Coach"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Bus Type</label>
              <input
                type="text"
                value={busType}
                onChange={(e) => setBusType(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Bus Brand</label>
              <input
                type="text"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Total Seating Capacity *</label>
              <input
                type="number"
                min={1}
                max={100}
                required
                value={seatingCapacity}
                onChange={(e) => setSeatingCapacity(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">AC / Non-AC</label>
              <select
                value={climateType}
                onChange={(e) => setClimateType(e.target.value as BusTypeOption)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="AC">AC</option>
                <option value="Non-AC">Non-AC</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Chassis Number</label>
              <input
                type="text"
                value={chassisNumber}
                onChange={(e) => setChassisNumber(e.target.value)}
                placeholder="Chassis No."
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Engine Number</label>
              <input
                type="text"
                value={engineNumber}
                onChange={(e) => setEngineNumber(e.target.value)}
                placeholder="Engine No."
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Manufacturing Year</label>
              <input
                type="number"
                min={1980}
                max={2100}
                value={manufacturingYear}
                onChange={(e) => setManufacturingYear(e.target.value)}
                placeholder="e.g., 2024"
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Date of Registration</label>
              <input
                type="date"
                value={registrationDate}
                onChange={(e) => setRegistrationDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Current Bus Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BusStatusOption)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Under Maintenance">Under Maintenance</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Image Path / URL</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Facilities (comma-separated)
              </label>
              <input
                type="text"
                value={facilitiesText}
                onChange={(e) => setFacilitiesText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>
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
              {saving ? 'Saving...' : editing ? 'Update Bus' : 'Save Bus'}
            </Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* 12. Search and Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B1F3A]">
            <Filter className="h-4 w-4 text-[#D4AF37]" />
            <span>Search &amp; Filter Buses</span>
          </h3>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-[#B69121] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchReg}
              onChange={(e) => setSearchReg(e.target.value)}
              placeholder="Search Reg. No or name..."
              className="w-full rounded-lg border border-slate-300 bg-[#F4F6F9] py-2 pl-8 pr-2.5"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as 'All' | 'Active' | 'Inactive' | 'Under Maintenance'
              )
            }
            aria-label="Filter by bus status"
            className="rounded-lg border border-slate-300 bg-[#F4F6F9] px-2.5 py-2"
          >
            <option value="All">All Bus Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Under Maintenance">Under Maintenance</option>
          </select>

          <select
            value={fcFilter}
            onChange={(e) =>
              setFcFilter(
                e.target.value as 'All' | 'Valid' | 'Expiring Soon' | 'Expired' | 'Not Added'
              )
            }
            aria-label="Filter by FC status"
            className="rounded-lg border border-slate-300 bg-[#F4F6F9] px-2.5 py-2"
          >
            <option value="All">All FC Statuses</option>
            <option value="Valid">FC: Valid</option>
            <option value="Expiring Soon">FC: Expiring Soon</option>
            <option value="Expired">FC: Expired</option>
            <option value="Not Added">FC: Not Added</option>
          </select>

          <select
            value={insuranceFilter}
            onChange={(e) =>
              setInsuranceFilter(
                e.target.value as 'All' | 'Valid' | 'Expiring Soon' | 'Expired' | 'Not Added'
              )
            }
            aria-label="Filter by insurance status"
            className="rounded-lg border border-slate-300 bg-[#F4F6F9] px-2.5 py-2"
          >
            <option value="All">All Insurance Statuses</option>
            <option value="Valid">Insurance: Valid</option>
            <option value="Expiring Soon">Insurance: Expiring Soon</option>
            <option value="Expired">Insurance: Expired</option>
            <option value="Not Added">Insurance: Not Added</option>
          </select>

          <select
            value={permitFilter}
            onChange={(e) =>
              setPermitFilter(
                e.target.value as 'All' | 'Valid' | 'Expiring Soon' | 'Expired' | 'Not Added'
              )
            }
            aria-label="Filter by permit status"
            className="rounded-lg border border-slate-300 bg-[#F4F6F9] px-2.5 py-2"
          >
            <option value="All">All Permit Statuses</option>
            <option value="Valid">Permit: Valid</option>
            <option value="Expiring Soon">Permit: Expiring Soon</option>
            <option value="Expired">Permit: Expired</option>
            <option value="Not Added">Permit: Not Added</option>
          </select>

          <select
            value={serviceFilter}
            onChange={(e) =>
              setServiceFilter(
                e.target.value as 'All' | 'Due Soon' | 'Overdue' | 'Scheduled' | 'Not Added'
              )
            }
            aria-label="Filter by service due status"
            className="rounded-lg border border-slate-300 bg-[#F4F6F9] px-2.5 py-2"
          >
            <option value="All">All Service Schedules</option>
            <option value="Due Soon">Service: Due Within 30 Days</option>
            <option value="Overdue">Service: Overdue</option>
            <option value="Scheduled">Service: Up to Date</option>
            <option value="Not Added">Service: Not Added</option>
          </select>
        </div>
      </div>

      {/* Bus Cards Grid */}
      {filteredBuses.length === 0 ? (
        <EmptyState
          title="No matching buses found"
          description="Try clearing search or compliance filters to see all fleet coaches."
          action={
            <Button size="sm" variant="primary" onClick={resetFilters}>
              Show All Buses
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredBuses.map((bus) => {
            const normStatus = normalizeBusDisplayStatus(bus.status);
            const fcEval = evaluateExpiryDate(bus.fcDetails?.expiryDate);
            const insEval = evaluateExpiryDate(bus.insuranceDetails?.expiryDate);
            const permEval = getWorstPermitEvaluation(bus.permits);
            const pucEval = evaluateExpiryDate(bus.pucDetails?.expiryDate);
            const srvEval = getUpcomingServiceEvaluation(bus.serviceHistory);

            return (
              <div
                key={bus.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={bus.imageUrl}
                      alt={bus.name}
                      className="h-16 w-24 rounded-xl object-cover border border-slate-200"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                          {bus.name}
                        </h3>
                        <span className="rounded-md bg-[#F4F6F9] border border-slate-200 px-2 py-0.5 font-mono text-xs font-bold text-[#0B1F3A]">
                          {bus.registrationCode}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {bus.manufacturer} {bus.busType} • {bus.seatingCapacity} Seats
                        {bus.manufacturingYear ? ` • ${bus.manufacturingYear}` : ''}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        <StatusBadge status={bus.climateType} />
                        <StatusBadge status={normStatus} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Compliance Mini-Matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                  {[
                    {
                      label: 'FC',
                      tab: 'fc' as BusDetailTabKey,
                      status: fcEval.status,
                      sub: bus.fcDetails?.expiryDate
                        ? formatDateReadable(bus.fcDetails.expiryDate)
                        : 'Not set',
                    },
                    {
                      label: 'Insurance',
                      tab: 'insurance' as BusDetailTabKey,
                      status: insEval.status,
                      sub: bus.insuranceDetails?.expiryDate
                        ? formatDateReadable(bus.insuranceDetails.expiryDate)
                        : 'Not set',
                    },
                    {
                      label: 'Permits',
                      tab: 'permits' as BusDetailTabKey,
                      status: permEval.status,
                      sub: `${(bus.permits || []).length} record(s)`,
                    },
                    {
                      label: 'PUC',
                      tab: 'puc' as BusDetailTabKey,
                      status: pucEval.status,
                      sub: bus.pucDetails?.expiryDate
                        ? formatDateReadable(bus.pucDetails.expiryDate)
                        : 'Not set',
                    },
                    {
                      label: 'Service',
                      tab: 'service' as BusDetailTabKey,
                      status:
                        srvEval.bucket === 'Overdue'
                          ? 'Expired'
                          : srvEval.bucket === 'Due Soon'
                          ? 'Expiring Soon'
                          : srvEval.bucket === 'Scheduled'
                          ? 'Valid'
                          : 'Not Added',
                      sub: srvEval.dueDate
                        ? formatDateReadable(srvEval.dueDate)
                        : `${(bus.serviceHistory || []).length} log(s)`,
                    },
                  ].map((pill) => (
                    <button
                      key={pill.label}
                      type="button"
                      onClick={() => openBusTab(bus.id, pill.tab)}
                      className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-2 text-left hover:border-[#D4AF37] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-[#0B1F3A]">{pill.label}</span>
                        {(pill.status === 'Expired' || pill.status === 'Expiring Soon') && (
                          <AlertTriangle
                            className={`h-3 w-3 ${
                              pill.status === 'Expired' ? 'text-rose-600' : 'text-amber-600'
                            }`}
                          />
                        )}
                      </div>
                      <p
                        className={`mt-0.5 font-semibold ${
                          pill.status === 'Valid'
                            ? 'text-emerald-700'
                            : pill.status === 'Expiring Soon'
                            ? 'text-amber-700'
                            : pill.status === 'Expired'
                            ? 'text-rose-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {pill.status}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">{pill.sub}</p>
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => openBusTab(bus.id, 'basic')}
                  >
                    <Eye className="h-3.5 w-3.5" /> View Details, Docs &amp; Service
                  </Button>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEdit(bus)}>
                      <Edit2 className="h-3.5 w-3.5" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => void handleDeleteBus(bus.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 11. Bus Details 8-Tab Modal */}
      {selectedBusForModal && (
        <BusDetailTabsModal
          key={selectedBusForModal.id}
          bus={selectedBusForModal}
          initialTab={detailTab}
          onUpdateBus={updateBus}
          onClose={() => setDetailBusId(null)}
        />
      )}
    </div>
  );
};

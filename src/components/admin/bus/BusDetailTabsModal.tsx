import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  BusFront,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileBadge,
  Fuel,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import type {
  Bus,
  BusDocumentMetadata,
  BusPermitItem,
  BusRoadTaxItem,
  BusServiceRecord,
  BusStatusOption,
  BusTypeOption,
  BusTyreBatteryHistoryItem,
  PermitTypeOption,
  ServiceTypeOption,
  TyreConditionOption,
} from '../../../types/travel';
import {
  evaluateExpiryDate,
  getLatestRoadTax,
  getUpcomingServiceEvaluation,
  normalizeBusDisplayStatus,
  openProtectedBusDocument,
} from '../../../utils/busCompliance';
import { formatCurrencyINR, formatDateReadable } from '../../../utils/whatsapp';
import { Button, ErrorAlert, StatusBadge } from '../../common/UIComponents';
import { DocumentUploadField } from './DocumentUploadField';

export type BusDetailTabKey =
  | 'basic'
  | 'fc'
  | 'insurance'
  | 'permits'
  | 'road-tax'
  | 'puc'
  | 'service'
  | 'tyre-battery';

const TABS: { id: BusDetailTabKey; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'basic', label: 'Basic Details', icon: BusFront },
  { id: 'fc', label: 'FC Details', icon: ClipboardCheck },
  { id: 'insurance', label: 'Insurance', icon: ShieldCheck },
  { id: 'permits', label: 'Permits', icon: FileBadge },
  { id: 'road-tax', label: 'Road Tax', icon: Receipt },
  { id: 'puc', label: 'PUC Certificate', icon: Fuel },
  { id: 'service', label: 'Service History', icon: Wrench },
  { id: 'tyre-battery', label: 'Tyre & Battery History', icon: BatteryCharging },
];

const SERVICE_TYPES: ServiceTypeOption[] = [
  'Regular Service',
  'Oil Change',
  'Engine Service',
  'Brake Service',
  'Tyre Replacement',
  'Battery Replacement',
  'AC Service',
  'General Repair',
];

const PERMIT_TYPES: PermitTypeOption[] = [
  'National Permit',
  'State Permit',
  'Tourist Permit',
];

interface BusDetailTabsModalProps {
  bus: Bus;
  initialTab?: BusDetailTabKey;
  onUpdateBus: (next: Bus) => Promise<Bus>;
  onClose: () => void;
}

export const BusDetailTabsModal: React.FC<BusDetailTabsModalProps> = ({
  bus,
  initialTab = 'basic',
  onUpdateBus,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<BusDetailTabKey>(initialTab);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Tab 1: Basic Details
  const [regCode, setRegCode] = useState(bus.registrationCode);
  const [name, setName] = useState(bus.name);
  const [busType, setBusType] = useState(bus.busType || 'Tourist Coach');
  const [manufacturer, setManufacturer] = useState(bus.manufacturer || 'Ashok Leyland');
  const [seatingCapacity, setSeatingCapacity] = useState<number>(bus.seatingCapacity || 54);
  const [climateType, setClimateType] = useState<BusTypeOption>(bus.climateType);
  const [chassisNumber, setChassisNumber] = useState(bus.chassisNumber || '');
  const [engineNumber, setEngineNumber] = useState(bus.engineNumber || '');
  const [manufacturingYear, setManufacturingYear] = useState<string>(
    bus.manufacturingYear ? String(bus.manufacturingYear) : ''
  );
  const [registrationDate, setRegistrationDate] = useState(bus.registrationDate || '');
  const [status, setStatus] = useState<BusStatusOption>(normalizeBusDisplayStatus(bus.status));
  const [imageUrl, setImageUrl] = useState(bus.imageUrl || '/images/bus-ac-coach.jpg');
  const [facilitiesText, setFacilitiesText] = useState((bus.facilities || []).join(', '));
  const [description, setDescription] = useState(bus.description || '');

  // Tab 2: FC Details
  const [fcCertNo, setFcCertNo] = useState(bus.fcDetails?.certificateNumber || '');
  const [fcIssueDate, setFcIssueDate] = useState(bus.fcDetails?.issueDate || '');
  const [fcExpiryDate, setFcExpiryDate] = useState(bus.fcDetails?.expiryDate || '');
  const [fcNotes, setFcNotes] = useState(bus.fcDetails?.notes || '');
  const [fcDoc, setFcDoc] = useState<BusDocumentMetadata>({
    documentId: bus.fcDetails?.documentId || '',
    documentName: bus.fcDetails?.documentName || '',
    documentUrl: bus.fcDetails?.documentUrl || '',
  });

  // Tab 3: Insurance
  const [insCompany, setInsCompany] = useState(bus.insuranceDetails?.companyName || '');
  const [insPolicyNo, setInsPolicyNo] = useState(bus.insuranceDetails?.policyNumber || '');
  const [insType, setInsType] = useState(bus.insuranceDetails?.insuranceType || 'Comprehensive');
  const [insStartDate, setInsStartDate] = useState(bus.insuranceDetails?.startDate || '');
  const [insExpiryDate, setInsExpiryDate] = useState(bus.insuranceDetails?.expiryDate || '');
  const [insPremium, setInsPremium] = useState<string>(
    bus.insuranceDetails?.premiumAmount ? String(bus.insuranceDetails.premiumAmount) : ''
  );
  const [insNotes, setInsNotes] = useState(bus.insuranceDetails?.notes || '');
  const [insDoc, setInsDoc] = useState<BusDocumentMetadata>({
    documentId: bus.insuranceDetails?.documentId || '',
    documentName: bus.insuranceDetails?.documentName || '',
    documentUrl: bus.insuranceDetails?.documentUrl || '',
  });

  // Tab 4: Permits
  const [permitType, setPermitType] = useState<PermitTypeOption>('National Permit');
  const [permitNumber, setPermitNumber] = useState('');
  const [permitIssueDate, setPermitIssueDate] = useState('');
  const [permitExpiryDate, setPermitExpiryDate] = useState('');
  const [permitNotes, setPermitNotes] = useState('');
  const [permitDoc, setPermitDoc] = useState<BusDocumentMetadata>({});
  const [editingPermitId, setEditingPermitId] = useState<string | null>(null);

  // Tab 5: Road Tax
  const [taxReceiptNumber, setTaxReceiptNumber] = useState('');
  const [taxAmount, setTaxAmount] = useState('');
  const [taxPaymentDate, setTaxPaymentDate] = useState('');
  const [taxNextDueDate, setTaxNextDueDate] = useState('');
  const [taxStatus, setTaxStatus] = useState<'Paid' | 'Pending' | 'Overdue'>('Paid');
  const [taxNotes, setTaxNotes] = useState('');
  const [taxDoc, setTaxDoc] = useState<BusDocumentMetadata>({});

  // Tab 6: PUC Certificate
  const [pucCertNo, setPucCertNo] = useState(bus.pucDetails?.certificateNumber || '');
  const [pucIssueDate, setPucIssueDate] = useState(bus.pucDetails?.issueDate || '');
  const [pucExpiryDate, setPucExpiryDate] = useState(bus.pucDetails?.expiryDate || '');
  const [pucNotes, setPucNotes] = useState(bus.pucDetails?.notes || '');
  const [pucDoc, setPucDoc] = useState<BusDocumentMetadata>({
    documentId: bus.pucDetails?.documentId || '',
    documentName: bus.pucDetails?.documentName || '',
    documentUrl: bus.pucDetails?.documentUrl || '',
  });

  // Tab 7: Service History
  const [srvType, setSrvType] = useState<ServiceTypeOption>('Regular Service');
  const [srvDate, setSrvDate] = useState('');
  const [srvOdometer, setSrvOdometer] = useState('');
  const [srvCenter, setSrvCenter] = useState('');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvCost, setSrvCost] = useState('');
  const [srvNextDue, setSrvNextDue] = useState('');
  const [srvStatus, setSrvStatus] = useState<'Completed' | 'Pending'>('Completed');
  const [srvDoc, setSrvDoc] = useState<BusDocumentMetadata>({});
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

  // Tab 8: Tyre & Battery
  const [tyreDate, setTyreDate] = useState(bus.tyreDetails?.lastReplacementDate || '');
  const [tyreCond, setTyreCond] = useState<TyreConditionOption | ''>(
    bus.tyreDetails?.condition || 'Good'
  );
  const [tyreNotes, setTyreNotes] = useState(bus.tyreDetails?.notes || '');
  const [battInstallDate, setBattInstallDate] = useState(
    bus.batteryDetails?.installationDate || ''
  );
  const [battWarrantyExpiry, setBattWarrantyExpiry] = useState(
    bus.batteryDetails?.warrantyExpiryDate || ''
  );
  const [battBrand, setBattBrand] = useState(bus.batteryDetails?.brandModel || '');
  const [battNotes, setBattNotes] = useState(bus.batteryDetails?.notes || '');

  const [tbType, setTbType] = useState<'Tyre' | 'Battery'>('Tyre');
  const [tbActionDate, setTbActionDate] = useState('');
  const [tbCondition, setTbCondition] = useState<TyreConditionOption>('Good');
  const [tbBrandOrSpec, setTbBrandOrSpec] = useState('');
  const [tbWarrantyDate, setTbWarrantyDate] = useState('');
  const [tbOdometer, setTbOdometer] = useState('');
  const [tbCost, setTbCost] = useState('');
  const [tbNotes, setTbNotes] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, bus.id]);

  const notifySaved = (msg: string) => {
    setErrorMsg('');
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleOpenDoc = async (url?: string, fileName?: string) => {
    if (!url) return;
    setErrorMsg('');
    try {
      await openProtectedBusDocument(url, fileName);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to open document.');
    }
  };

  const saveBusPatch = async (patch: Partial<Bus>, msg: string) => {
    setErrorMsg('');
    setSaving(true);
    try {
      await onUpdateBus({ ...bus, ...patch });
      notifySaved(msg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBasic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regCode.trim() || !name.trim()) {
      setErrorMsg('Bus Registration Number and Bus Name are required.');
      return;
    }
    if (seatingCapacity < 1) {
      setErrorMsg('Total seating capacity must be at least 1.');
      return;
    }
    const parsedYear = manufacturingYear.trim() ? Number(manufacturingYear) : null;
    if (parsedYear !== null && (parsedYear < 1980 || parsedYear > 2100)) {
      setErrorMsg('Manufacturing Year must be between 1980 and 2100.');
      return;
    }

    await saveBusPatch(
      {
        registrationCode: regCode.trim(),
        name: name.trim(),
        busType: busType.trim() || 'Tourist Coach',
        manufacturer: manufacturer.trim() || 'Ashok Leyland',
        seatingCapacity: Number(seatingCapacity) || 54,
        climateType,
        chassisNumber: chassisNumber.trim(),
        engineNumber: engineNumber.trim(),
        manufacturingYear: parsedYear,
        registrationDate,
        status,
        imageUrl: imageUrl.trim() || '/images/bus-ac-coach.jpg',
        facilities: facilitiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        description: description.trim(),
      },
      'Basic bus details updated in MongoDB.'
    );
  };

  const handleSaveFc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fcCertNo.trim() || !fcIssueDate || !fcExpiryDate) {
      setErrorMsg('FC Certificate Number, Issue Date, and Expiry Date are required.');
      return;
    }
    if (fcExpiryDate < fcIssueDate) {
      setErrorMsg('FC Expiry Date cannot be earlier than Issue Date.');
      return;
    }
    await saveBusPatch(
      {
        fcDetails: {
          certificateNumber: fcCertNo.trim(),
          issueDate: fcIssueDate,
          expiryDate: fcExpiryDate,
          notes: fcNotes.trim(),
          ...fcDoc,
        },
      },
      'Fitness Certificate (FC) details saved.'
    );
  };

  const handleSaveInsurance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!insCompany.trim() || !insPolicyNo.trim() || !insStartDate || !insExpiryDate) {
      setErrorMsg(
        'Insurance Company Name, Policy Number, Start Date, and Expiry Date are required.'
      );
      return;
    }
    if (insExpiryDate < insStartDate) {
      setErrorMsg('Policy Expiry Date cannot be earlier than Start Date.');
      return;
    }
    await saveBusPatch(
      {
        insuranceDetails: {
          companyName: insCompany.trim(),
          policyNumber: insPolicyNo.trim(),
          insuranceType: insType.trim() || 'Comprehensive',
          startDate: insStartDate,
          expiryDate: insExpiryDate,
          premiumAmount: Math.max(0, Number(insPremium) || 0),
          notes: insNotes.trim(),
          ...insDoc,
        },
      },
      'Insurance details saved.'
    );
  };

  const handleSavePermit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!permitNumber.trim() || !permitIssueDate || !permitExpiryDate) {
      setErrorMsg('Permit Number, Issue Date, and Expiry Date are required.');
      return;
    }
    if (permitExpiryDate < permitIssueDate) {
      setErrorMsg('Permit Expiry Date cannot be earlier than Issue Date.');
      return;
    }

    const currentPermits = bus.permits || [];
    let nextPermits: Partial<BusPermitItem>[];
    if (editingPermitId) {
      nextPermits = currentPermits.map((p) =>
        p.id === editingPermitId
          ? {
              ...p,
              permitType,
              permitNumber: permitNumber.trim(),
              issueDate: permitIssueDate,
              expiryDate: permitExpiryDate,
              notes: permitNotes.trim(),
              ...permitDoc,
            }
          : p
      );
    } else {
      nextPermits = [
        ...currentPermits,
        {
          permitType,
          permitNumber: permitNumber.trim(),
          issueDate: permitIssueDate,
          expiryDate: permitExpiryDate,
          notes: permitNotes.trim(),
          ...permitDoc,
        },
      ];
    }

    await saveBusPatch(
      { permits: nextPermits as BusPermitItem[] },
      editingPermitId ? 'Permit updated.' : 'Permit added to bus.'
    );
    setEditingPermitId(null);
    setPermitNumber('');
    setPermitIssueDate('');
    setPermitExpiryDate('');
    setPermitNotes('');
    setPermitDoc({});
  };

  const handleDeletePermit = async (permitId: string) => {
    if (!window.confirm('Delete this permit from this bus?')) return;
    const nextPermits = (bus.permits || []).filter((p) => p.id !== permitId);
    await saveBusPatch({ permits: nextPermits }, 'Permit deleted.');
  };

  const handleAddRoadTax = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taxReceiptNumber.trim() || !taxPaymentDate || !taxNextDueDate) {
      setErrorMsg('Tax Receipt Number, Payment Date, and Next Due Date are required.');
      return;
    }
    const amt = Number(taxAmount);
    if (Number.isNaN(amt) || amt < 0) {
      setErrorMsg('Please enter a valid Road Tax amount.');
      return;
    }
    const nextTaxRecords: Partial<BusRoadTaxItem>[] = [
      {
        receiptNumber: taxReceiptNumber.trim(),
        taxAmount: amt,
        paymentDate: taxPaymentDate,
        nextDueDate: taxNextDueDate,
        paymentStatus: taxStatus,
        notes: taxNotes.trim(),
        ...taxDoc,
      },
      ...(bus.roadTaxRecords || []),
    ];
    await saveBusPatch(
      { roadTaxRecords: nextTaxRecords as BusRoadTaxItem[] },
      'Road tax record saved.'
    );
    setTaxReceiptNumber('');
    setTaxAmount('');
    setTaxPaymentDate('');
    setTaxNextDueDate('');
    setTaxNotes('');
    setTaxDoc({});
  };

  const handleUpdateTaxStatus = async (
    taxId: string,
    nextStatus: 'Paid' | 'Pending' | 'Overdue'
  ) => {
    const nextTax = (bus.roadTaxRecords || []).map((t) =>
      t.id === taxId ? { ...t, paymentStatus: nextStatus } : t
    );
    await saveBusPatch({ roadTaxRecords: nextTax }, 'Road tax status updated.');
  };

  const handleDeleteRoadTax = async (taxId: string) => {
    if (!window.confirm('Delete this road tax entry?')) return;
    const nextTax = (bus.roadTaxRecords || []).filter((t) => t.id !== taxId);
    await saveBusPatch({ roadTaxRecords: nextTax }, 'Road tax record deleted.');
  };

  const handleSavePuc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pucCertNo.trim() || !pucIssueDate || !pucExpiryDate) {
      setErrorMsg('PUC Certificate Number, Issue Date, and Expiry Date are required.');
      return;
    }
    if (pucExpiryDate < pucIssueDate) {
      setErrorMsg('PUC Expiry Date cannot be earlier than Issue Date.');
      return;
    }
    await saveBusPatch(
      {
        pucDetails: {
          certificateNumber: pucCertNo.trim(),
          issueDate: pucIssueDate,
          expiryDate: pucExpiryDate,
          notes: pucNotes.trim(),
          ...pucDoc,
        },
      },
      'Pollution Certificate (PUC) saved.'
    );
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!srvDate || !srvCenter.trim()) {
      setErrorMsg('Service Date and Service Centre Name are required.');
      return;
    }
    const current = bus.serviceHistory || [];
    const entry: Partial<BusServiceRecord> = {
      serviceType: srvType,
      serviceDate: srvDate,
      odometerReading: Math.max(0, Number(srvOdometer) || 0),
      serviceCenterName: srvCenter.trim(),
      description: srvDesc.trim(),
      cost: Math.max(0, Number(srvCost) || 0),
      nextServiceDueDate: srvNextDue,
      status: srvStatus,
      ...srvDoc,
    };

    const nextHistory = editingServiceId
      ? current.map((item) => (item.id === editingServiceId ? { ...item, ...entry } : item))
      : [entry, ...current];

    await saveBusPatch(
      { serviceHistory: nextHistory as BusServiceRecord[] },
      editingServiceId ? 'Service record updated.' : 'Service record added to bus history.'
    );

    setEditingServiceId(null);
    setSrvDate('');
    setSrvOdometer('');
    setSrvCenter('');
    setSrvDesc('');
    setSrvCost('');
    setSrvNextDue('');
    setSrvStatus('Completed');
    setSrvDoc({});
  };

  const handleToggleServiceStatus = async (
    serviceId: string,
    nextStatus: 'Completed' | 'Pending'
  ) => {
    const nextHistory = (bus.serviceHistory || []).map((s) =>
      s.id === serviceId ? { ...s, status: nextStatus } : s
    );
    await saveBusPatch({ serviceHistory: nextHistory }, 'Service status updated.');
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!window.confirm('Delete this service record?')) return;
    const nextHistory = (bus.serviceHistory || []).filter((s) => s.id !== serviceId);
    await saveBusPatch({ serviceHistory: nextHistory }, 'Service record deleted.');
  };

  const handleSaveTyreBatterySummary = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBusPatch(
      {
        tyreDetails: {
          lastReplacementDate: tyreDate,
          condition: tyreCond,
          notes: tyreNotes.trim(),
        },
        batteryDetails: {
          installationDate: battInstallDate,
          warrantyExpiryDate: battWarrantyExpiry,
          brandModel: battBrand.trim(),
          notes: battNotes.trim(),
        },
      },
      'Current tyre & battery details saved.'
    );
  };

  const handleAddTyreBatteryHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tbActionDate) {
      setErrorMsg('Please select the replacement / installation date.');
      return;
    }

    const newItem: Partial<BusTyreBatteryHistoryItem> = {
      itemType: tbType,
      actionDate: tbActionDate,
      tyreCondition: tbType === 'Tyre' ? tbCondition : '',
      brandOrSpec: tbBrandOrSpec.trim(),
      warrantyExpiryDate: tbType === 'Battery' ? tbWarrantyDate : '',
      odometerReading: Math.max(0, Number(tbOdometer) || 0),
      cost: Math.max(0, Number(tbCost) || 0),
      notes: tbNotes.trim(),
    };

    const nextHistory = [newItem, ...(bus.tyreBatteryHistory || [])] as BusTyreBatteryHistoryItem[];
    const patch: Partial<Bus> = { tyreBatteryHistory: nextHistory };

    if (tbType === 'Tyre') {
      setTyreDate(tbActionDate);
      setTyreCond(tbCondition);
      patch.tyreDetails = {
        lastReplacementDate: tbActionDate,
        condition: tbCondition,
        notes: tbNotes.trim() || tyreNotes.trim(),
      };
    } else {
      setBattInstallDate(tbActionDate);
      if (tbWarrantyDate) setBattWarrantyExpiry(tbWarrantyDate);
      if (tbBrandOrSpec.trim()) setBattBrand(tbBrandOrSpec.trim());
      patch.batteryDetails = {
        installationDate: tbActionDate,
        warrantyExpiryDate: tbWarrantyDate || battWarrantyExpiry,
        brandModel: tbBrandOrSpec.trim() || battBrand,
        notes: tbNotes.trim() || battNotes.trim(),
      };
    }

    await saveBusPatch(patch, `${tbType} replacement added to history.`);
    setTbActionDate('');
    setTbBrandOrSpec('');
    setTbWarrantyDate('');
    setTbOdometer('');
    setTbCost('');
    setTbNotes('');
  };

  const handleDeleteTyreBatteryEntry = async (entryId: string) => {
    if (!window.confirm('Delete this history entry?')) return;
    const nextHistory = (bus.tyreBatteryHistory || []).filter((h) => h.id !== entryId);
    await saveBusPatch({ tyreBatteryHistory: nextHistory }, 'History entry deleted.');
  };

  const fcEval = evaluateExpiryDate(fcExpiryDate || bus.fcDetails?.expiryDate);
  const insEval = evaluateExpiryDate(insExpiryDate || bus.insuranceDetails?.expiryDate);
  const pucEval = evaluateExpiryDate(pucExpiryDate || bus.pucDetails?.expiryDate);
  const battEval = evaluateExpiryDate(battWarrantyExpiry || bus.batteryDetails?.warrantyExpiryDate);
  const latestTax = getLatestRoadTax(bus.roadTaxRecords);
  const srvEval = getUpcomingServiceEvaluation(bus.serviceHistory);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071426]/75 p-3 sm:p-5 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bus-detail-modal-title"
    >
      <div className="flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#F4F6F9] shadow-2xl">
        {/* Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0B1F3A] px-6 py-4 text-white">
          <div className="flex items-center gap-3.5">
            <img
              src={bus.imageUrl}
              alt={bus.name}
              className="h-12 w-16 rounded-lg object-cover border border-[#D4AF37]/60"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="bus-detail-modal-title" className="font-display text-xl font-bold">
                  {bus.name}
                </h2>
                <span className="rounded-md bg-[#D4AF37] px-2 py-0.5 font-mono text-xs font-bold text-[#0B1F3A]">
                  {bus.registrationCode}
                </span>
                <StatusBadge status={normalizeBusDisplayStatus(bus.status)} />
                <StatusBadge status={bus.climateType} />
              </div>
              <p className="mt-0.5 text-xs text-slate-300">
                {bus.manufacturer} • {bus.busType} • {bus.seatingCapacity} Seats
                {bus.chassisNumber ? ` • Chassis: ${bus.chassisNumber}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close bus details view"
            className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 8 Section Tabs */}
        <div className="border-b border-slate-200 bg-white px-4 py-2.5 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {TABS.map((tab, idx) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0B1F3A] text-[#D4AF37] shadow-sm'
                      : 'text-[#0B1F3A] hover:bg-[#F4F6F9]'
                  }`}
                >
                  <tab.icon className="h-3.5 w-3.5" />
                  <span>
                    {idx + 1}. {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {errorMsg && <ErrorAlert message={errorMsg} onDismiss={() => setErrorMsg('')} />}
          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs sm:text-sm font-medium text-emerald-900">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: Basic Details */}
          {activeTab === 'basic' && (
            <form
              onSubmit={handleSaveBasic}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                  Basic Bus Registration &amp; Coach Specifications
                </h3>
                <StatusBadge status={status} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Bus Registration Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={regCode}
                    onChange={(e) => setRegCode(e.target.value)}
                    placeholder="e.g., TN-56-AB-1234"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Bus Name / Bus Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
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
                  <label className="block text-xs font-semibold mb-1">
                    Total Seating Capacity *
                  </label>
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
                    placeholder="Enter chassis number"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Engine Number</label>
                  <input
                    type="text"
                    value={engineNumber}
                    onChange={(e) => setEngineNumber(e.target.value)}
                    placeholder="Enter engine number"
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
                    placeholder="e.g., 2023"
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

              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Basic Details'}
              </Button>
            </form>
          )}

          {/* TAB 2: FC Details */}
          {activeTab === 'fc' && (
            <form
              onSubmit={handleSaveFc}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    FC (Fitness Certificate) Management — {bus.registrationCode}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Remaining days and status update automatically from the FC Expiry Date.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={fcEval.status} />
                  {fcEval.daysRemaining !== null && (
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        fcEval.level === 'red'
                          ? 'bg-rose-100 text-rose-800'
                          : fcEval.level === 'yellow'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {fcEval.notificationLabel}
                    </span>
                  )}
                </div>
              </div>

              {fcEval.level !== 'neutral' && fcEval.level !== 'green' && (
                <div
                  className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-medium ${
                    fcEval.level === 'red'
                      ? 'border-rose-200 bg-rose-50 text-rose-900'
                      : 'border-amber-200 bg-amber-50 text-amber-900'
                  }`}
                >
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    {fcEval.status === 'Expired'
                      ? `Expired Alert: Fitness Certificate expired ${Math.abs(
                          fcEval.daysRemaining ?? 0
                        )} day(s) ago.`
                      : (fcEval.daysRemaining ?? 99) <= 7
                      ? `Critical Alert: Fitness Certificate expires in ${fcEval.daysRemaining} day(s) (within 7 days).`
                      : `Warning: Fitness Certificate expires in ${fcEval.daysRemaining} day(s) (within 30 days).`}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    FC Certificate Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={fcCertNo}
                    onChange={(e) => setFcCertNo(e.target.value)}
                    placeholder="e.g., TN-FC-2026-00981"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">FC Issue Date *</label>
                  <input
                    type="date"
                    required
                    value={fcIssueDate}
                    onChange={(e) => setFcIssueDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">FC Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={fcExpiryDate}
                    onChange={(e) => setFcExpiryDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <DocumentUploadField
                busId={bus.id}
                category="fc"
                label="Upload FC Certificate (PDF / Image)"
                value={fcDoc}
                onChange={setFcDoc}
                onError={setErrorMsg}
              />

              <div>
                <label className="block text-xs font-semibold mb-1">Remarks (Optional)</label>
                <input
                  type="text"
                  value={fcNotes}
                  onChange={(e) => setFcNotes(e.target.value)}
                  placeholder="RTO office, inspection notes..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save FC Certificate'}
              </Button>
            </form>
          )}

          {/* TAB 3: Insurance */}
          {activeTab === 'insurance' && (
            <form
              onSubmit={handleSaveInsurance}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Insurance Management — {bus.registrationCode}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Policy expiry and renewal alerts are tracked automatically.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={insEval.status} />
                  {insEval.daysRemaining !== null && (
                    <span className="text-xs font-semibold text-slate-600">
                      {insEval.notificationLabel}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Insurance Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={insCompany}
                    onChange={(e) => setInsCompany(e.target.value)}
                    placeholder="e.g., New India Assurance"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Policy Number *</label>
                  <input
                    type="text"
                    required
                    value={insPolicyNo}
                    onChange={(e) => setInsPolicyNo(e.target.value)}
                    placeholder="Enter policy number"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Insurance Type</label>
                  <input
                    type="text"
                    value={insType}
                    onChange={(e) => setInsType(e.target.value)}
                    placeholder="Comprehensive / Third Party"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Policy Start Date *</label>
                  <input
                    type="date"
                    required
                    value={insStartDate}
                    onChange={(e) => setInsStartDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Policy Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={insExpiryDate}
                    onChange={(e) => setInsExpiryDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Premium Amount (INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={insPremium}
                    onChange={(e) => setInsPremium(e.target.value)}
                    placeholder="e.g., 45000"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <DocumentUploadField
                busId={bus.id}
                category="insurance"
                label="Upload Insurance Document (PDF / Image)"
                value={insDoc}
                onChange={setInsDoc}
                onError={setErrorMsg}
              />

              <div>
                <label className="block text-xs font-semibold mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={insNotes}
                  onChange={(e) => setInsNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Insurance Details'}
              </Button>
            </form>
          )}

          {/* TAB 4: Permits */}
          {activeTab === 'permits' && (
            <div className="space-y-5 text-sm">
              <form
                onSubmit={handleSavePermit}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {editingPermitId ? 'Edit Bus Permit' : 'Add Permit'} — {bus.registrationCode}
                  </h3>
                  {editingPermitId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPermitId(null);
                        setPermitNumber('');
                        setPermitIssueDate('');
                        setPermitExpiryDate('');
                        setPermitNotes('');
                        setPermitDoc({});
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Permit Type *</label>
                    <select
                      value={permitType}
                      onChange={(e) => setPermitType(e.target.value as PermitTypeOption)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      {PERMIT_TYPES.map((pt) => (
                        <option key={pt} value={pt}>
                          {pt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Permit Number *</label>
                    <input
                      type="text"
                      required
                      value={permitNumber}
                      onChange={(e) => setPermitNumber(e.target.value)}
                      placeholder="Enter permit number"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Issue Date *</label>
                    <input
                      type="date"
                      required
                      value={permitIssueDate}
                      onChange={(e) => setPermitIssueDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Expiry Date *</label>
                    <input
                      type="date"
                      required
                      value={permitExpiryDate}
                      onChange={(e) => setPermitExpiryDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <DocumentUploadField
                  busId={bus.id}
                  category="permit"
                  label="Upload Permit Document (PDF / Image)"
                  value={permitDoc}
                  onChange={setPermitDoc}
                  onError={setErrorMsg}
                />

                <Button type="submit" variant="gold" disabled={saving}>
                  <Plus className="h-4 w-4" />
                  <span>
                    {saving
                      ? 'Saving...'
                      : editingPermitId
                      ? 'Update Permit'
                      : 'Add Permit to Bus'}
                  </span>
                </Button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-3 font-display font-bold text-[#0B1F3A]">
                  Registered Permits ({(bus.permits || []).length})
                </div>
                {(bus.permits || []).length === 0 ? (
                  <p className="p-5 text-xs text-slate-500">
                    No permits added for this bus yet.
                  </p>
                ) : (
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#F4F6F9] text-xs uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Permit Type</th>
                        <th className="px-4 py-3">Permit Number</th>
                        <th className="px-4 py-3">Issue → Expiry</th>
                        <th className="px-4 py-3">Status / Notification</th>
                        <th className="px-4 py-3">Document</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(bus.permits || []).map((p) => {
                        const ev = evaluateExpiryDate(p.expiryDate);
                        return (
                          <tr key={p.id}>
                            <td className="px-4 py-3 font-semibold text-[#0B1F3A]">
                              {p.permitType}
                            </td>
                            <td className="px-4 py-3 font-mono text-xs">{p.permitNumber}</td>
                            <td className="px-4 py-3 text-xs">
                              {formatDateReadable(p.issueDate)} → {formatDateReadable(p.expiryDate)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <StatusBadge status={ev.status} />
                                <span className="text-[11px] text-slate-500">
                                  {ev.notificationLabel}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              {p.documentUrl ? (
                                <button
                                  type="button"
                                  onClick={() => void handleOpenDoc(p.documentUrl, p.documentName)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-[#B69121] cursor-pointer"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" /> View
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">None</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setEditingPermitId(p.id);
                                  setPermitType(p.permitType);
                                  setPermitNumber(p.permitNumber);
                                  setPermitIssueDate(p.issueDate);
                                  setPermitExpiryDate(p.expiryDate);
                                  setPermitNotes(p.notes || '');
                                  setPermitDoc({
                                    documentId: p.documentId,
                                    documentName: p.documentName,
                                    documentUrl: p.documentUrl,
                                  });
                                }}
                              >
                                Edit
                              </Button>
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => void handleDeletePermit(p.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: Road Tax */}
          {activeTab === 'road-tax' && (
            <div className="space-y-5 text-sm">
              <form
                onSubmit={handleAddRoadTax}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Road Tax Management — {bus.registrationCode}
                  </h3>
                  {latestTax && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-500">Latest Status:</span>
                      <StatusBadge status={latestTax.paymentStatus} />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Tax Receipt Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={taxReceiptNumber}
                      onChange={(e) => setTaxReceiptNumber(e.target.value)}
                      placeholder="Receipt No."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Tax Amount (INR) *</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={taxAmount}
                      onChange={(e) => setTaxAmount(e.target.value)}
                      placeholder="e.g., 14500"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Payment Date *</label>
                    <input
                      type="date"
                      required
                      value={taxPaymentDate}
                      onChange={(e) => setTaxPaymentDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Next Due Date *</label>
                    <input
                      type="date"
                      required
                      value={taxNextDueDate}
                      onChange={(e) => setTaxNextDueDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Payment Status</label>
                    <select
                      value={taxStatus}
                      onChange={(e) =>
                        setTaxStatus(e.target.value as 'Paid' | 'Pending' | 'Overdue')
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="Paid">Paid</option>
                      <option value="Pending">Pending</option>
                      <option value="Overdue">Overdue</option>
                    </select>
                  </div>
                </div>

                <DocumentUploadField
                  busId={bus.id}
                  category="roadTax"
                  label="Upload Tax Receipt (PDF / Image)"
                  value={taxDoc}
                  onChange={setTaxDoc}
                  onError={setErrorMsg}
                />

                <Button type="submit" variant="gold" disabled={saving}>
                  <Plus className="h-4 w-4" /> Save Road Tax Record
                </Button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-3 font-display font-bold text-[#0B1F3A]">
                  Road Tax History ({(bus.roadTaxRecords || []).length})
                </div>
                {(bus.roadTaxRecords || []).length === 0 ? (
                  <p className="p-5 text-xs text-slate-500">
                    No road tax payments recorded yet.
                  </p>
                ) : (
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#F4F6F9] text-xs uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Receipt No.</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Payment Date</th>
                        <th className="px-4 py-3">Next Due Date</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Receipt</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(bus.roadTaxRecords || []).map((t) => {
                        const dueEval = evaluateExpiryDate(t.nextDueDate);
                        return (
                          <tr key={t.id}>
                            <td className="px-4 py-3 font-mono text-xs">{t.receiptNumber}</td>
                            <td className="px-4 py-3 font-semibold">
                              {formatCurrencyINR(t.taxAmount)}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              {formatDateReadable(t.paymentDate)}
                            </td>
                            <td className="px-4 py-3 text-xs">
                              <div>{formatDateReadable(t.nextDueDate)}</div>
                              {dueEval.level !== 'neutral' && (
                                <span className="text-[11px] text-slate-500">
                                  {dueEval.notificationLabel}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <select
                                value={t.paymentStatus}
                                onChange={(e) =>
                                  void handleUpdateTaxStatus(
                                    t.id,
                                    e.target.value as 'Paid' | 'Pending' | 'Overdue'
                                  )
                                }
                                className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                              >
                                <option value="Paid">Paid</option>
                                <option value="Pending">Pending</option>
                                <option value="Overdue">Overdue</option>
                              </select>
                            </td>
                            <td className="px-4 py-3">
                              {t.documentUrl ? (
                                <button
                                  type="button"
                                  onClick={() => void handleOpenDoc(t.documentUrl, t.documentName)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-[#B69121] cursor-pointer"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" /> View
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">None</span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => void handleDeleteRoadTax(t.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: PUC Certificate */}
          {activeTab === 'puc' && (
            <form
              onSubmit={handleSavePuc}
              className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Pollution Certificate (PUC) — {bus.registrationCode}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Automatic expiry reminders update based on PUC Expiry Date.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={pucEval.status} />
                  {pucEval.daysRemaining !== null && (
                    <span className="text-xs font-semibold text-slate-600">
                      {pucEval.notificationLabel}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    PUC Certificate Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={pucCertNo}
                    onChange={(e) => setPucCertNo(e.target.value)}
                    placeholder="e.g., PUC-TN56-0987"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Issue Date *</label>
                  <input
                    type="date"
                    required
                    value={pucIssueDate}
                    onChange={(e) => setPucIssueDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={pucExpiryDate}
                    onChange={(e) => setPucExpiryDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  />
                </div>
              </div>

              <DocumentUploadField
                busId={bus.id}
                category="puc"
                label="Upload PUC Certificate (PDF / Image)"
                value={pucDoc}
                onChange={setPucDoc}
                onError={setErrorMsg}
              />

              <div>
                <label className="block text-xs font-semibold mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={pucNotes}
                  onChange={(e) => setPucNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>

              <Button type="submit" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save PUC Certificate'}
              </Button>
            </form>
          )}

          {/* TAB 7: Service History */}
          {activeTab === 'service' && (
            <div className="space-y-5 text-sm">
              <form
                onSubmit={handleSaveService}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                      {editingServiceId ? 'Edit Service Record' : 'Add Service & Maintenance Record'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Bus: {bus.registrationCode}
                      {srvEval.dueDate ? ` • Next Due: ${formatDateReadable(srvEval.dueDate)}` : ''}
                    </p>
                  </div>
                  {editingServiceId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingServiceId(null);
                        setSrvDate('');
                        setSrvOdometer('');
                        setSrvCenter('');
                        setSrvDesc('');
                        setSrvCost('');
                        setSrvNextDue('');
                        setSrvStatus('Completed');
                        setSrvDoc({});
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A] cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Service Type *</label>
                    <select
                      value={srvType}
                      onChange={(e) => setSrvType(e.target.value as ServiceTypeOption)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      {SERVICE_TYPES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Service Date *</label>
                    <input
                      type="date"
                      required
                      value={srvDate}
                      onChange={(e) => setSrvDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Odometer Reading (KM)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={srvOdometer}
                      onChange={(e) => setSrvOdometer(e.target.value)}
                      placeholder="e.g., 142500"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Service Centre Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={srvCenter}
                      onChange={(e) => setSrvCenter(e.target.value)}
                      placeholder="Ashok Leyland Authorized Service"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold mb-1">
                      Service Description
                    </label>
                    <input
                      type="text"
                      value={srvDesc}
                      onChange={(e) => setSrvDesc(e.target.value)}
                      placeholder="Parts replaced, inspection notes..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Service Cost (INR)</label>
                    <input
                      type="number"
                      min={0}
                      value={srvCost}
                      onChange={(e) => setSrvCost(e.target.value)}
                      placeholder="e.g., 12500"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Next Service Due Date
                    </label>
                    <input
                      type="date"
                      value={srvNextDue}
                      onChange={(e) => setSrvNextDue(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Service Status</label>
                    <select
                      value={srvStatus}
                      onChange={(e) => setSrvStatus(e.target.value as 'Completed' | 'Pending')}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="Completed">Completed</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <DocumentUploadField
                      busId={bus.id}
                      category="service"
                      label="Upload Service Bill / Invoice (PDF / Image)"
                      value={srvDoc}
                      onChange={setSrvDoc}
                      onError={setErrorMsg}
                    />
                  </div>
                </div>

                <Button type="submit" variant="gold" disabled={saving}>
                  <Plus className="h-4 w-4" />
                  <span>
                    {saving
                      ? 'Saving...'
                      : editingServiceId
                      ? 'Update Service Record'
                      : 'Add Service Record'}
                  </span>
                </Button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-3 font-display font-bold text-[#0B1F3A]">
                  Complete Service History ({(bus.serviceHistory || []).length})
                </div>
                {(bus.serviceHistory || []).length === 0 ? (
                  <p className="p-5 text-xs text-slate-500">
                    No service or maintenance history logged for this bus yet.
                  </p>
                ) : (
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#F4F6F9] text-xs uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Date &amp; Type</th>
                        <th className="px-4 py-3">Centre &amp; Description</th>
                        <th className="px-4 py-3">Odometer</th>
                        <th className="px-4 py-3">Cost</th>
                        <th className="px-4 py-3">Next Due</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Invoice</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(bus.serviceHistory || []).map((s) => (
                        <tr key={s.id}>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-[#0B1F3A]">{s.serviceType}</p>
                            <p className="text-xs text-slate-500">
                              {formatDateReadable(s.serviceDate)}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs">
                            <p className="font-semibold text-[#0B1F3A]">{s.serviceCenterName}</p>
                            {s.description && (
                              <p className="text-slate-600 max-w-xs">{s.description}</p>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {s.odometerReading ? `${s.odometerReading.toLocaleString()} KM` : '—'}
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {formatCurrencyINR(s.cost || 0)}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {s.nextServiceDueDate ? formatDateReadable(s.nextServiceDueDate) : '—'}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={s.status}
                              onChange={(e) =>
                                void handleToggleServiceStatus(
                                  s.id,
                                  e.target.value as 'Completed' | 'Pending'
                                )
                              }
                              className="rounded-md border border-slate-300 px-2 py-1 text-xs"
                            >
                              <option value="Completed">Completed</option>
                              <option value="Pending">Pending</option>
                            </select>
                          </td>
                          <td className="px-4 py-3">
                            {s.documentUrl ? (
                              <button
                                type="button"
                                onClick={() => void handleOpenDoc(s.documentUrl, s.documentName)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B1F3A] hover:text-[#B69121] cursor-pointer"
                              >
                                <ExternalLink className="h-3.5 w-3.5" /> View
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">None</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingServiceId(s.id);
                                setSrvType(s.serviceType);
                                setSrvDate(s.serviceDate);
                                setSrvOdometer(s.odometerReading ? String(s.odometerReading) : '');
                                setSrvCenter(s.serviceCenterName);
                                setSrvDesc(s.description || '');
                                setSrvCost(s.cost ? String(s.cost) : '');
                                setSrvNextDue(s.nextServiceDueDate || '');
                                setSrvStatus(s.status);
                                setSrvDoc({
                                  documentId: s.documentId,
                                  documentName: s.documentName,
                                  documentUrl: s.documentUrl,
                                });
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => void handleDeleteService(s.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* TAB 8: Tyre & Battery History */}
          {activeTab === 'tyre-battery' && (
            <div className="space-y-5 text-sm">
              <form
                onSubmit={handleSaveTyreBatterySummary}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    Current Tyre &amp; Battery Status — {bus.registrationCode}
                  </h3>
                  {battEval.status !== 'Not Added' && <StatusBadge status={battEval.status} />}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-4 space-y-3">
                    <h4 className="font-bold text-[#0B1F3A]">Tyre Condition &amp; Replacement</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Tyre Replacement Date
                        </label>
                        <input
                          type="date"
                          value={tyreDate}
                          onChange={(e) => setTyreDate(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Tyre Condition</label>
                        <select
                          value={tyreCond}
                          onChange={(e) => setTyreCond(e.target.value as TyreConditionOption | '')}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                        >
                          <option value="Good">Good</option>
                          <option value="Average">Average</option>
                          <option value="Needs Replacement">Needs Replacement</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Tyre Notes</label>
                      <input
                        type="text"
                        value={tyreNotes}
                        onChange={(e) => setTyreNotes(e.target.value)}
                        placeholder="Front/Rear axle details..."
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-4 space-y-3">
                    <h4 className="font-bold text-[#0B1F3A]">Battery Installation &amp; Warranty</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Battery Installation Date
                        </label>
                        <input
                          type="date"
                          value={battInstallDate}
                          onChange={(e) => setBattInstallDate(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Battery Warranty Expiry
                        </label>
                        <input
                          type="date"
                          value={battWarrantyExpiry}
                          onChange={(e) => setBattWarrantyExpiry(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Battery Brand / Model
                        </label>
                        <input
                          type="text"
                          value={battBrand}
                          onChange={(e) => setBattBrand(e.target.value)}
                          placeholder="e.g., Amaron / Exide"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Battery Notes</label>
                        <input
                          type="text"
                          value={battNotes}
                          onChange={(e) => setBattNotes(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Current Tyre & Battery Status'}
                </Button>
              </form>

              <form
                onSubmit={handleAddTyreBatteryHistory}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
              >
                <h4 className="font-display text-base font-bold text-[#0B1F3A]">
                  Log Tyre / Battery Replacement History
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Component *</label>
                    <select
                      value={tbType}
                      onChange={(e) => setTbType(e.target.value as 'Tyre' | 'Battery')}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    >
                      <option value="Tyre">Tyre</option>
                      <option value="Battery">Battery</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      {tbType === 'Tyre' ? 'Replacement Date *' : 'Installation Date *'}
                    </label>
                    <input
                      type="date"
                      required
                      value={tbActionDate}
                      onChange={(e) => setTbActionDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  {tbType === 'Tyre' ? (
                    <div>
                      <label className="block text-xs font-semibold mb-1">Tyre Condition</label>
                      <select
                        value={tbCondition}
                        onChange={(e) => setTbCondition(e.target.value as TyreConditionOption)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      >
                        <option value="Good">Good</option>
                        <option value="Average">Average</option>
                        <option value="Needs Replacement">Needs Replacement</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Warranty Expiry Date
                      </label>
                      <input
                        type="date"
                        value={tbWarrantyDate}
                        onChange={(e) => setTbWarrantyDate(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-semibold mb-1">Brand / Position</label>
                    <input
                      type="text"
                      value={tbBrandOrSpec}
                      onChange={(e) => setTbBrandOrSpec(e.target.value)}
                      placeholder={tbType === 'Tyre' ? 'e.g., MRF Front Pair' : 'e.g., Exide 150Ah'}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Odometer (KM)</label>
                    <input
                      type="number"
                      min={0}
                      value={tbOdometer}
                      onChange={(e) => setTbOdometer(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Cost (INR)</label>
                    <input
                      type="number"
                      min={0}
                      value={tbCost}
                      onChange={(e) => setTbCost(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Notes</label>
                    <input
                      type="text"
                      value={tbNotes}
                      onChange={(e) => setTbNotes(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2"
                    />
                  </div>
                </div>

                <Button type="submit" variant="gold" disabled={saving}>
                  <Plus className="h-4 w-4" /> Add Replacement Record
                </Button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-3 font-display font-bold text-[#0B1F3A]">
                  Replacement History ({(bus.tyreBatteryHistory || []).length})
                </div>
                {(bus.tyreBatteryHistory || []).length === 0 ? (
                  <p className="p-5 text-xs text-slate-500">
                    No tyre or battery replacements logged yet.
                  </p>
                ) : (
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-[#F4F6F9] text-xs uppercase text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Component</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Brand / Condition</th>
                        <th className="px-4 py-3">Warranty Expiry</th>
                        <th className="px-4 py-3">Cost</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(bus.tyreBatteryHistory || []).map((entry) => (
                        <tr key={entry.id}>
                          <td className="px-4 py-3 font-semibold text-[#0B1F3A]">
                            {entry.itemType}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {formatDateReadable(entry.actionDate)}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {entry.brandOrSpec || '—'}
                            {entry.tyreCondition ? ` (${entry.tyreCondition})` : ''}
                          </td>
                          <td className="px-4 py-3 text-xs">
                            {entry.warrantyExpiryDate
                              ? formatDateReadable(entry.warrantyExpiryDate)
                              : '—'}
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {formatCurrencyINR(entry.cost || 0)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => void handleDeleteTyreBatteryEntry(entry.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

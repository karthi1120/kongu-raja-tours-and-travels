import type { Bus, BusPermitItem, BusRoadTaxItem, BusServiceRecord, ComplianceStatus } from '../types/travel';
import { getStoredSession } from '../services/apiClient';

export type AlertLevel = 'green' | 'yellow' | 'red';

export interface ExpiryEvaluation {
  status: ComplianceStatus;
  daysRemaining: number | null;
  level: AlertLevel | 'neutral';
  notificationLabel: string;
}

export interface FleetAlertItem {
  id: string;
  busId: string;
  busReg: string;
  busName: string;
  tab: 'fc' | 'insurance' | 'permits' | 'road-tax' | 'puc' | 'service' | 'tyre-battery';
  category: string;
  title: string;
  dueDate: string;
  daysRemaining: number | null;
  level: AlertLevel;
  badgeText: string;
}

export interface BusFleetSummaryStats {
  totalBuses: number;
  activeBuses: number;
  inactiveBuses: number;
  underMaintenanceBuses: number;
  fcExpiringSoon: number;
  insuranceExpiringSoon: number;
  permitExpiringSoon: number;
  upcomingServiceDue: number;
}

function parseIsoUtc(dateStr?: string): number | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const utc = Date.UTC(y, mo - 1, d);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return utc;
}

export function getDaysRemaining(dateStr?: string): number | null {
  const target = parseIsoUtc(dateStr);
  if (target === null) return null;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - todayUtc) / 86400000);
}

export function evaluateExpiryDate(dateStr?: string): ExpiryEvaluation {
  const days = getDaysRemaining(dateStr);
  if (days === null) {
    return {
      status: 'Not Added',
      daysRemaining: null,
      level: 'neutral',
      notificationLabel: 'Not Configured',
    };
  }
  if (days < 0) {
    return {
      status: 'Expired',
      daysRemaining: days,
      level: 'red',
      notificationLabel: `Expired Alert (${Math.abs(days)}d overdue)`,
    };
  }
  if (days <= 7) {
    return {
      status: 'Expiring Soon',
      daysRemaining: days,
      level: 'red',
      notificationLabel: days === 0 ? 'Critical Alert (Expires Today)' : `Critical Alert (${days}d left)`,
    };
  }
  if (days <= 30) {
    return {
      status: 'Expiring Soon',
      daysRemaining: days,
      level: 'yellow',
      notificationLabel: `Warning (${days}d left)`,
    };
  }
  return {
    status: 'Valid',
    daysRemaining: days,
    level: 'green',
    notificationLabel: `Valid (${days}d remaining)`,
  };
}

export function normalizeBusDisplayStatus(
  status: Bus['status']
): 'Active' | 'Inactive' | 'Under Maintenance' {
  if (status === 'In Maintenance' || status === 'Under Maintenance') {
    return 'Under Maintenance';
  }
  if (status === 'Inactive') return 'Inactive';
  return 'Active';
}

export function getWorstPermitEvaluation(permits?: BusPermitItem[]): ExpiryEvaluation {
  if (!permits || permits.length === 0) {
    return evaluateExpiryDate(undefined);
  }
  let worst: ExpiryEvaluation | null = null;
  for (const permit of permits) {
    const ev = evaluateExpiryDate(permit.expiryDate);
    if (
      !worst ||
      (ev.daysRemaining !== null &&
        (worst.daysRemaining === null || ev.daysRemaining < worst.daysRemaining))
    ) {
      worst = ev;
    }
  }
  return worst || evaluateExpiryDate(undefined);
}

export function getLatestRoadTax(records?: BusRoadTaxItem[]): BusRoadTaxItem | null {
  if (!records || records.length === 0) return null;
  return [...records].sort((a, b) => (b.paymentDate || '').localeCompare(a.paymentDate || ''))[0];
}

export function getUpcomingServiceEvaluation(services?: BusServiceRecord[]): {
  dueDate: string;
  daysRemaining: number | null;
  hasPending: boolean;
  bucket: 'Overdue' | 'Due Soon' | 'Scheduled' | 'Not Added';
} {
  if (!services || services.length === 0) {
    return { dueDate: '', daysRemaining: null, hasPending: false, bucket: 'Not Added' };
  }

  const hasPending = services.some((s) => s.status === 'Pending');
  const dated = services
    .filter((s) => Boolean(s.nextServiceDueDate))
    .map((s) => ({
      date: s.nextServiceDueDate,
      days: getDaysRemaining(s.nextServiceDueDate),
    }))
    .filter((x) => x.days !== null)
    .sort((a, b) => (a.days ?? 99999) - (b.days ?? 99999));

  if (dated.length === 0) {
    return {
      dueDate: '',
      daysRemaining: null,
      hasPending,
      bucket: hasPending ? 'Due Soon' : 'Scheduled',
    };
  }

  const earliest = dated[0];
  const d = earliest.days as number;
  const bucket = d < 0 ? 'Overdue' : d <= 30 || hasPending ? 'Due Soon' : 'Scheduled';
  return {
    dueDate: earliest.date,
    daysRemaining: d,
    hasPending,
    bucket,
  };
}

export function computeClientFleetSummary(buses: Bus[]): BusFleetSummaryStats {
  let activeBuses = 0;
  let inactiveBuses = 0;
  let underMaintenanceBuses = 0;
  let fcExpiringSoon = 0;
  let insuranceExpiringSoon = 0;
  let permitExpiringSoon = 0;
  let upcomingServiceDue = 0;

  for (const bus of buses) {
    const st = normalizeBusDisplayStatus(bus.status);
    if (st === 'Active') activeBuses += 1;
    else if (st === 'Inactive') inactiveBuses += 1;
    else underMaintenanceBuses += 1;

    const fc = evaluateExpiryDate(bus.fcDetails?.expiryDate);
    if (fc.status === 'Expiring Soon' || fc.status === 'Expired') fcExpiringSoon += 1;

    const ins = evaluateExpiryDate(bus.insuranceDetails?.expiryDate);
    if (ins.status === 'Expiring Soon' || ins.status === 'Expired') insuranceExpiringSoon += 1;

    const perm = getWorstPermitEvaluation(bus.permits);
    if (perm.status === 'Expiring Soon' || perm.status === 'Expired') permitExpiringSoon += 1;

    const srv = getUpcomingServiceEvaluation(bus.serviceHistory);
    if (srv.bucket === 'Overdue' || srv.bucket === 'Due Soon') upcomingServiceDue += 1;
  }

  return {
    totalBuses: buses.length,
    activeBuses,
    inactiveBuses,
    underMaintenanceBuses,
    fcExpiringSoon,
    insuranceExpiringSoon,
    permitExpiringSoon,
    upcomingServiceDue,
  };
}

export function collectFleetAlerts(buses: Bus[]): FleetAlertItem[] {
  const alerts: FleetAlertItem[] = [];

  for (const bus of buses) {
    // 1. FC expiry
    if (bus.fcDetails?.expiryDate) {
      const ev = evaluateExpiryDate(bus.fcDetails.expiryDate);
      if (ev.level !== 'neutral') {
        alerts.push({
          id: `${bus.id}-fc`,
          busId: bus.id,
          busReg: bus.registrationCode,
          busName: bus.name,
          tab: 'fc',
          category: 'FC Expiry',
          title: `FC ${bus.fcDetails.certificateNumber ? `(${bus.fcDetails.certificateNumber})` : ''}`.trim(),
          dueDate: bus.fcDetails.expiryDate,
          daysRemaining: ev.daysRemaining,
          level: ev.level,
          badgeText: ev.notificationLabel,
        });
      }
    }

    // 2. Insurance expiry
    if (bus.insuranceDetails?.expiryDate) {
      const ev = evaluateExpiryDate(bus.insuranceDetails.expiryDate);
      if (ev.level !== 'neutral') {
        alerts.push({
          id: `${bus.id}-ins`,
          busId: bus.id,
          busReg: bus.registrationCode,
          busName: bus.name,
          tab: 'insurance',
          category: 'Insurance Expiry',
          title: `Insurance ${bus.insuranceDetails.policyNumber ? `(${bus.insuranceDetails.policyNumber})` : ''}`.trim(),
          dueDate: bus.insuranceDetails.expiryDate,
          daysRemaining: ev.daysRemaining,
          level: ev.level,
          badgeText: ev.notificationLabel,
        });
      }
    }

    // 3. Permit expiry
    for (const permit of bus.permits || []) {
      const ev = evaluateExpiryDate(permit.expiryDate);
      if (ev.level !== 'neutral') {
        alerts.push({
          id: `${bus.id}-permit-${permit.id}`,
          busId: bus.id,
          busReg: bus.registrationCode,
          busName: bus.name,
          tab: 'permits',
          category: 'Permit Expiry',
          title: `${permit.permitType} (${permit.permitNumber})`,
          dueDate: permit.expiryDate,
          daysRemaining: ev.daysRemaining,
          level: ev.level,
          badgeText: ev.notificationLabel,
        });
      }
    }

    // 4. PUC expiry
    if (bus.pucDetails?.expiryDate) {
      const ev = evaluateExpiryDate(bus.pucDetails.expiryDate);
      if (ev.level !== 'neutral') {
        alerts.push({
          id: `${bus.id}-puc`,
          busId: bus.id,
          busReg: bus.registrationCode,
          busName: bus.name,
          tab: 'puc',
          category: 'PUC Expiry',
          title: `PUC ${bus.pucDetails.certificateNumber ? `(${bus.pucDetails.certificateNumber})` : ''}`.trim(),
          dueDate: bus.pucDetails.expiryDate,
          daysRemaining: ev.daysRemaining,
          level: ev.level,
          badgeText: ev.notificationLabel,
        });
      }
    }

    // 5. Road Tax due date
    const latestTax = getLatestRoadTax(bus.roadTaxRecords);
    if (latestTax?.nextDueDate) {
      const ev = evaluateExpiryDate(latestTax.nextDueDate);
      const forcedRed = latestTax.paymentStatus === 'Overdue' || ev.level === 'red';
      const level: AlertLevel = forcedRed
        ? 'red'
        : latestTax.paymentStatus === 'Pending' || ev.level === 'yellow'
        ? 'yellow'
        : 'green';
      alerts.push({
        id: `${bus.id}-tax`,
        busId: bus.id,
        busReg: bus.registrationCode,
        busName: bus.name,
        tab: 'road-tax',
        category: 'Road Tax Due',
        title: `Road Tax Receipt ${latestTax.receiptNumber} (${latestTax.paymentStatus})`,
        dueDate: latestTax.nextDueDate,
        daysRemaining: ev.daysRemaining,
        level,
        badgeText:
          latestTax.paymentStatus === 'Overdue'
            ? 'Overdue'
            : latestTax.paymentStatus === 'Pending'
            ? 'Payment Pending'
            : ev.notificationLabel,
      });
    }

    // 6. Upcoming bus service
    const srvEval = getUpcomingServiceEvaluation(bus.serviceHistory);
    if (srvEval.bucket !== 'Not Added') {
      const level: AlertLevel =
        srvEval.bucket === 'Overdue'
          ? 'red'
          : srvEval.bucket === 'Due Soon'
          ? 'yellow'
          : 'green';
      alerts.push({
        id: `${bus.id}-service`,
        busId: bus.id,
        busReg: bus.registrationCode,
        busName: bus.name,
        tab: 'service',
        category: 'Bus Service',
        title: srvEval.hasPending
          ? 'Pending Service Record'
          : 'Next Scheduled Service',
        dueDate: srvEval.dueDate || 'Pending',
        daysRemaining: srvEval.daysRemaining,
        level,
        badgeText:
          srvEval.bucket === 'Overdue'
            ? `Overdue (${Math.abs(srvEval.daysRemaining ?? 0)}d)`
            : srvEval.bucket === 'Due Soon'
            ? srvEval.daysRemaining !== null
              ? `Due in ${srvEval.daysRemaining}d`
              : 'Pending'
            : `Valid (${srvEval.daysRemaining ?? 0}d left)`,
      });
    }

    // 7. Battery warranty expiry
    if (bus.batteryDetails?.warrantyExpiryDate) {
      const ev = evaluateExpiryDate(bus.batteryDetails.warrantyExpiryDate);
      if (ev.level !== 'neutral') {
        alerts.push({
          id: `${bus.id}-battery`,
          busId: bus.id,
          busReg: bus.registrationCode,
          busName: bus.name,
          tab: 'tyre-battery',
          category: 'Battery Warranty',
          title: `Battery Warranty ${bus.batteryDetails.brandModel ? `(${bus.batteryDetails.brandModel})` : ''}`.trim(),
          dueDate: bus.batteryDetails.warrantyExpiryDate,
          daysRemaining: ev.daysRemaining,
          level: ev.level,
          badgeText: ev.notificationLabel,
        });
      }
    }
  }

  const rank: Record<AlertLevel, number> = { red: 0, yellow: 1, green: 2 };
  return alerts.sort((a, b) => {
    if (rank[a.level] !== rank[b.level]) return rank[a.level] - rank[b.level];
    return (a.daysRemaining ?? 99999) - (b.daysRemaining ?? 99999);
  });
}

export async function uploadBusDocumentFile(
  busId: string,
  file: File,
  category: 'fc' | 'insurance' | 'permit' | 'roadTax' | 'puc' | 'service' | 'other'
): Promise<{ documentId: string; documentName: string; documentUrl: string }> {
  const allowed = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type.toLowerCase())) {
    throw new Error('Only PDF, JPG, PNG, or WEBP certificate/bill files are supported.');
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('File size must be 5 MB or less.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });

  const session = getStoredSession();
  const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
  const response = await fetch(`${apiBase}/api/buses/${busId}/documents`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
    },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type,
      dataUrl,
      category,
    }),
  });

  const json = await response.json().catch(() => ({}));
  if (!response.ok || !json?.data) {
    throw new Error(json?.message || 'Document upload failed.');
  }

  return json.data;
}

export async function openProtectedBusDocument(documentUrl: string, fileName?: string): Promise<void> {
  if (!documentUrl) return;
  const session = getStoredSession();
  const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
  const targetUrl = documentUrl.startsWith('http') ? documentUrl : `${apiBase}${documentUrl}`;

  const response = await fetch(targetUrl, {
    headers: session?.token ? { Authorization: `Bearer ${session.token}` } : {},
  });

  if (!response.ok) {
    throw new Error('Unable to load document. Please check your admin session.');
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const win = window.open(objectUrl, '_blank', 'noopener,noreferrer');
  if (!win) {
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName || 'bus-document';
    link.click();
  }
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

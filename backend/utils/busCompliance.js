/**
 * Pure date & compliance status helpers used by both backend summary stats
 * and API responses. Never invents dates or dummy alerts.
 */

export function parseIsoDateUtc(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return utc;
}

export function getTodayUtc() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

export function getDaysRemaining(dateStr) {
  const target = parseIsoDateUtc(dateStr);
  if (target === null) return null;
  return Math.round((target - getTodayUtc()) / 86400000);
}

export function getExpiryComplianceStatus(dateStr) {
  const daysRemaining = getDaysRemaining(dateStr);
  if (daysRemaining === null) {
    return { status: 'Not Added', daysRemaining: null, severity: 'none' };
  }
  if (daysRemaining < 0) {
    return { status: 'Expired', daysRemaining, severity: 'red' };
  }
  if (daysRemaining <= 7) {
    return { status: 'Expiring Soon', daysRemaining, severity: 'critical' };
  }
  if (daysRemaining <= 30) {
    return { status: 'Expiring Soon', daysRemaining, severity: 'yellow' };
  }
  return { status: 'Valid', daysRemaining, severity: 'green' };
}

export function normalizeBusStatus(status) {
  if (status === 'In Maintenance' || status === 'Under Maintenance') {
    return 'Under Maintenance';
  }
  if (status === 'Inactive') return 'Inactive';
  return 'Active';
}

export function computeBusFleetSummary(buses) {
  let activeBuses = 0;
  let inactiveBuses = 0;
  let underMaintenanceBuses = 0;
  let fcExpiringSoon = 0;
  let insuranceExpiringSoon = 0;
  let permitExpiringSoon = 0;
  let upcomingServiceDue = 0;

  for (const bus of buses) {
    const normStatus = normalizeBusStatus(bus.status);
    if (normStatus === 'Active') activeBuses += 1;
    else if (normStatus === 'Inactive') inactiveBuses += 1;
    else underMaintenanceBuses += 1;

    const fc = getExpiryComplianceStatus(bus.fcDetails?.expiryDate);
    if (fc.status === 'Expiring Soon' || fc.status === 'Expired') fcExpiringSoon += 1;

    const ins = getExpiryComplianceStatus(bus.insuranceDetails?.expiryDate);
    if (ins.status === 'Expiring Soon' || ins.status === 'Expired') insuranceExpiringSoon += 1;

    const permits = Array.isArray(bus.permits) ? bus.permits : [];
    if (
      permits.some((p) => {
        const st = getExpiryComplianceStatus(p.expiryDate);
        return st.status === 'Expiring Soon' || st.status === 'Expired';
      })
    ) {
      permitExpiringSoon += 1;
    }

    const services = Array.isArray(bus.serviceHistory) ? bus.serviceHistory : [];
    if (
      services.some((s) => {
        if (s.status === 'Pending') return true;
        if (!s.nextServiceDueDate) return false;
        const d = getDaysRemaining(s.nextServiceDueDate);
        return d !== null && d <= 30;
      })
    ) {
      upcomingServiceDue += 1;
    }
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

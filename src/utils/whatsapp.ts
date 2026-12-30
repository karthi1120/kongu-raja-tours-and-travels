export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  let digits = (whatsappNumber || '').replace(/\D/g, '');
  if (!digits || digits === '910000000000' || /^0+$/.test(digits)) {
    digits = '919791292645';
  } else if (digits.length === 10) {
    digits = `91${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateReadable(dateStr: string): string {
  if (!dateStr) return 'Flexible Date';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function parseIsoDateUtc(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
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

export function calculateDurationFromDates(
  departureDate: string,
  returnDate: string
): { durationDays: number; durationLabel: string } | null {
  const startUtc = parseIsoDateUtc(departureDate);
  const endUtc = parseIsoDateUtc(returnDate);
  if (startUtc === null || endUtc === null) return null;

  const nights = Math.round((endUtc - startUtc) / 86400000);
  if (nights < 0) return null;

  const days = nights + 1;
  const durationLabel =
    nights === 0
      ? '1 Day'
      : `${days} Days / ${nights} ${nights === 1 ? 'Night' : 'Nights'}`;

  return { durationDays: days, durationLabel };
}

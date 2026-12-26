import { DEFAULT_CURRENCY, DEFAULT_TIMEZONE } from '../constants/domain';

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

/**
 * Formats a YYYY-MM-DD studio or event date string into DD-MMM-YY (e.g. "29-Dec-26").
 */
export function formatEventDateDdMmmYy(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return dateStr;
  const [, yyyy, mm, dd] = match;
  if (!yyyy || !mm || !dd) return dateStr;
  const monthIdx = Number(mm) - 1;
  const monthLabel = SHORT_MONTHS[monthIdx];
  if (!monthLabel) return dateStr;
  return `${dd}-${monthLabel}-${yyyy.slice(2)}`;
}

/**
 * Converts a 24-hour HH:mm string into 12-hour format (e.g. "20:00" -> "8:00 PM").
 */
export function formatTime12Hour(timeStr: string): string {
  const match = /^(\d{1,2}):(\d{2})/.exec(timeStr.trim());
  if (!match) return timeStr;
  const hours24 = Number(match[1]);
  const minutes = match[2];
  if (!Number.isFinite(hours24) || hours24 < 0 || hours24 > 23) return timeStr;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes} ${period}`;
}

/**
 * Formats start & end HH:mm times into a compact 12-hour range with timezone suffix.
 */
export function formatTimeRange12Hour(
  startHhMm: string,
  endHhMm: string,
  tzSuffix: string = 'IST'
): string {
  const base = `${formatTime12Hour(startHhMm)} – ${formatTime12Hour(endHhMm)}`;
  return tzSuffix ? `${base} ${tzSuffix}` : base;
}

/**
 * Formats a numeric amount in INR (or configured currency) using en-IN grouping.
 */
export function formatCurrency(amount: number, currency: string = DEFAULT_CURRENCY): string {
  const hasDecimals = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Formats an ISO timestamp in the studio's configured IANA timezone
 * using DD-MMM-YY · 12-hour format by default.
 */
export function formatStudioDateTime(
  isoTimestamp: string | Date,
  timezone: string = DEFAULT_TIMEZONE,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = typeof isoTimestamp === 'string' ? new Date(isoTimestamp) : isoTimestamp;
  if (Number.isNaN(date.getTime())) return '';

  if (options) {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: timezone,
      hour12: true,
      ...options,
    })
      .format(date)
      .replace(/\b(am|pm)\b/gi, (m) => m.toUpperCase());
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    day: '2-digit',
    month: 'short',
    year: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? '';
  const period = get('dayPeriod').toUpperCase();
  return `${get('day')}-${get('month')}-${get('year')}, ${get('hour')}:${get('minute')} ${period}`;
}

/**
 * Builds a clean wa.me WhatsApp enquiry link without mutating inventory.
 */
export function buildWhatsAppEnquiryUrl(params: {
  whatsappNumber: string;
  productName: string;
  sku: string;
  variantLabel: string;
  priceInr: number;
  productUrl: string;
  referenceCode?: string;
  customerName?: string;
}): string {
  const digitsOnly = params.whatsappNumber.replace(/\D/g, '');
  const lines = [
    'Hello Shyama Nails & Jewels,',
    'I would like to enquire about this piece:',
    `• Product: ${params.productName}`,
    `• SKU: ${params.sku}`,
    `• Variant: ${params.variantLabel}`,
    `• Price: ${formatCurrency(params.priceInr)}`,
    `• Link: ${params.productUrl}`,
  ];

  if (params.referenceCode) {
    lines.push(`• Ref: ${params.referenceCode}`);
  }
  if (params.customerName) {
    lines.push(`• Name: ${params.customerName}`);
  }

  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(lines.join('\n'))}`;
}

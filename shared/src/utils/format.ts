import { DEFAULT_CURRENCY, DEFAULT_TIMEZONE } from '../constants/domain';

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
 * Formats an ISO timestamp in the studio's configured IANA timezone.
 */
export function formatStudioDateTime(
  isoTimestamp: string | Date,
  timezone: string = DEFAULT_TIMEZONE,
  options: Intl.DateTimeFormatOptions = {
    dateStyle: 'medium',
    timeStyle: 'short',
  }
): string {
  const date = typeof isoTimestamp === 'string' ? new Date(isoTimestamp) : isoTimestamp;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: timezone,
    ...options,
  }).format(date);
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

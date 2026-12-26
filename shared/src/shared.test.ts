import assert from 'node:assert/strict';
import test from 'node:test';
import { formatIsoDobToDisplay, normalizePhoneNumber, parseDobToIso } from './validation/common';
import {
  buildWhatsAppEnquiryUrl,
  formatCurrency,
  formatEventDateDdMmmYy,
  formatStudioDateTime,
  formatTime12Hour,
  formatTimeRange12Hour,
} from './utils/format';

test('normalizePhoneNumber normalizes Indian mobile numbers to E.164', () => {
  assert.equal(normalizePhoneNumber('9876543210'), '+919876543210');
  assert.equal(normalizePhoneNumber('098765 43210'), '+919876543210');
  assert.equal(normalizePhoneNumber('+91-98765-43210'), '+919876543210');
  assert.equal(normalizePhoneNumber('1234567890'), null);
});

test('normalizePhoneNumber respects allowInternational flag', () => {
  assert.equal(normalizePhoneNumber('+447700900077', { allowInternational: false }), null);
  assert.equal(
    normalizePhoneNumber('+447700900077', { allowInternational: true }),
    '+447700900077'
  );
});

test('parseDobToIso and formatIsoDobToDisplay preserve DD-MM-YYYY without timezone drift', () => {
  const iso = parseDobToIso('14-08-1998');
  assert.equal(iso, '1998-08-14');
  assert.equal(formatIsoDobToDisplay(iso!), '14-08-1998');
  assert.equal(parseDobToIso('31-02-1998'), null);
});

test('formatCurrency formats INR cleanly and buildWhatsAppEnquiryUrl encodes message', () => {
  assert.equal(formatCurrency(2499), '₹2,499');
  const url = buildWhatsAppEnquiryUrl({
    whatsappNumber: '+91 98765 43210',
    productName: 'Kundan Choker',
    sku: 'SHY-KC-01',
    variantLabel: 'Antique Gold',
    priceInr: 2499,
    productUrl: 'https://www.shyamanailsandjewels.com/jewellery/kundan-choker',
  });
  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
  assert.ok(url.includes('SHY-KC-01'));
});

test('date and time helpers format DD-MMM-YY and 12-hour IST cleanly', () => {
  assert.equal(formatEventDateDdMmmYy('2026-12-29'), '29-Dec-26');
  assert.equal(formatTime12Hour('00:05'), '12:05 AM');
  assert.equal(formatTime12Hour('11:00'), '11:00 AM');
  assert.equal(formatTime12Hour('12:30'), '12:30 PM');
  assert.equal(formatTime12Hour('20:00'), '8:00 PM');
  assert.equal(formatTimeRange12Hour('11:00', '20:00'), '11:00 AM – 8:00 PM IST');
  assert.equal(formatStudioDateTime('2026-12-29T09:30:00.000Z'), '29-Dec-26, 3:00 PM');
});

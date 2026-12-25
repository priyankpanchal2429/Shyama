import assert from 'node:assert/strict';
import test from 'node:test';
import { formatIsoDobToDisplay, normalizePhoneNumber, parseDobToIso } from './validation/common';
import { buildWhatsAppEnquiryUrl, formatCurrency } from './utils/format';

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

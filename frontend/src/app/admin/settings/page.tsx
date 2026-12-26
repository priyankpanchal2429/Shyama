'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { RiSaveLine } from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import { CloudinaryImageInput } from '@/components/admin/CloudinaryImageInput';
import { CustomerAppQrCard } from '@/components/admin/CustomerAppQrCard';
import {
  fetchAdminBusinessSettings,
  updateAdminBusinessSettings,
} from '@/lib/admin-api';

export default function SettingsModulePage() {
  const { hasPermission } = useAdminSession();
  const canManage = hasPermission('settings:manage');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [businessName, setBusinessName] = useState('Shyama Nails & Jewels');
  const [logoUrl, setLogoUrl] = useState('/brand/shyama-logo.png');
  const [whatsappNumber, setWhatsappNumber] = useState('+919712121627');
  const [studioAddress, setStudioAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('+919712121627');
  const [contactEmail, setContactEmail] = useState('');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [currency, setCurrency] = useState('INR');
  const [allowInternationalPhones, setAllowInternationalPhones] = useState(false);
  const [allowNegativeInventory, setAllowNegativeInventory] = useState(false);
  const [instagram, setInstagram] = useState('https://www.instagram.com/shyama_nails_and_jewels/');
  const [facebook, setFacebook] = useState('');
  const [youtube, setYoutube] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void fetchAdminBusinessSettings().then((res) => {
      if (!active) return;
      if (res.ok) {
        const s = res.data.settings;
        setBusinessName(s.businessName);
        setLogoUrl(s.logoUrl);
        setWhatsappNumber(s.whatsappNumber);
        setStudioAddress(s.studioAddress);
        setContactPhone(s.contactPhone);
        setContactEmail(s.contactEmail ?? '');
        setTimezone(s.timezone);
        setCurrency(s.currency);
        setAllowInternationalPhones(s.allowInternationalPhones);
        setAllowNegativeInventory(s.allowNegativeInventory);
        setInstagram(s.socialLinks.instagram ?? '');
        setFacebook(s.socialLinks.facebook ?? '');
        setYoutube(s.socialLinks.youtube ?? '');
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    setSaving(true);

    const res = await updateAdminBusinessSettings({
      businessName,
      logoUrl,
      whatsappNumber,
      studioAddress,
      contactPhone,
      contactEmail,
      timezone,
      currency,
      allowInternationalPhones,
      allowNegativeInventory,
      socialLinks: {
        instagram,
        facebook,
        youtube,
      },
    });

    setSaving(false);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }

    setFeedback('Business settings updated across Customer and Admin apps.');
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="h-72 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-title-1-semibold text-text-primary">Business Settings</h1>
        <p className="text-caption-1-regular text-text-secondary">
          Configure official logo, WhatsApp concierge number, studio address, phone &amp; stock rules.
        </p>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-caption-1-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      ) : null}

      {feedback ? (
        <div className="rounded-2xl border border-brand-gold/40 bg-background-secondary-default px-4 py-3 text-caption-1-medium text-text-primary">
          {feedback}
        </div>
      ) : null}

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-xs"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">Business Name</label>
            <input
              type="text"
              required
              disabled={!canManage}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">Official WhatsApp Business Number</label>
            <input
              type="tel"
              required
              disabled={!canManage}
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+919820012345"
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-caption-1-medium">Official Brand Logo</label>
          <input
            type="text"
            required
            disabled={!canManage}
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
          />
          {canManage ? (
            <CloudinaryImageInput
              folder="brand"
              images={logoUrl.startsWith('http') ? [logoUrl] : []}
              onChange={(imgs) => {
                if (imgs[0]) setLogoUrl(imgs[0]);
              }}
              single
            />
          ) : null}
        </div>

        <div className="space-y-1.5">
          <label className="block text-caption-1-medium">Studio Address</label>
          <input
            type="text"
            required
            disabled={!canManage}
            value={studioAddress}
            onChange={(e) => setStudioAddress(e.target.value)}
            className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">Contact Phone</label>
            <input
              type="tel"
              required
              disabled={!canManage}
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">Contact Email</label>
            <input
              type="email"
              disabled={!canManage}
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="studio@shyamanailsandjewels.com"
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">Instagram URL</label>
            <input
              type="url"
              disabled={!canManage}
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-caption-1-regular"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">Facebook URL</label>
            <input
              type="url"
              disabled={!canManage}
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-caption-1-regular"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">YouTube URL</label>
            <input
              type="url"
              disabled={!canManage}
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-caption-1-regular"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 border-t border-separator-border pt-4 text-caption-1-medium">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              disabled={!canManage}
              checked={allowInternationalPhones}
              onChange={(e) => setAllowInternationalPhones(e.target.checked)}
              className="size-4 accent-brand-forest"
            />
            <span>Allow international customer phone numbers</span>
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              disabled={!canManage}
              checked={allowNegativeInventory}
              onChange={(e) => setAllowNegativeInventory(e.target.checked)}
              className="size-4 accent-brand-forest"
            />
            <span>Permit negative inventory for authorized roles</span>
          </label>
        </div>

        {canManage ? (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-brand-forest px-6 text-caption-1-medium text-brand-forest-ink disabled:opacity-60"
            >
              <RiSaveLine className="size-4" aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Business Settings'}</span>
            </button>
          </div>
        ) : null}
      </form>

      <CustomerAppQrCard />
    </div>
  );
}

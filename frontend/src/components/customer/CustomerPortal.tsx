'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  RiCalendarCheckLine,
  RiDeleteBinLine,
  RiEyeLine,
  RiEyeOffLine,
  RiHeartLine,
  RiLogoutBoxRLine,
  RiUser3Line,
  RiWhatsappLine,
} from '@remixicon/react';
import { ProductCard } from '@/components/customer/ProductCard';
import {
  cancelAppointment,
  changeCustomerPassword,
  fetchMyAppointments,
  fetchMyEnquiries,
  fetchMyWishlist,
  logoutCustomer,
  removeWishlistItem,
  updateCustomerProfile,
} from '@/lib/customer-api';
import {
  formatCurrency,
  formatIsoDobToDisplay,
  formatStudioDateTime,
  type CustomerAppointmentDto,
  type EnquiryDto,
  type UserDto,
  type WishlistItemDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

type AccountTab = 'appointments' | 'wishlist' | 'enquiries' | 'profile';

export function CustomerPortal({
  user,
  onUserUpdated,
  onLoggedOut,
}: {
  user: UserDto;
  onUserUpdated: (user: UserDto) => void;
  onLoggedOut: () => void;
}) {
  const [tab, setTab] = useState<AccountTab>('appointments');
  const [appointments, setAppointments] = useState<CustomerAppointmentDto[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItemDto[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryDto[]>([]);
  const [loadingLists, setLoadingLists] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Profile form states
  const [userIdInput, setUserIdInput] = useState(user.userId ?? '');
  const [fullName, setFullName] = useState(user.fullName);
  const [dobDisplay, setDobDisplay] = useState(formatIsoDobToDisplay(user.dateOfBirth));
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const loadAccountData = useCallback(async () => {
    setLoadingLists(true);
    const [apptRes, wishRes, enqRes] = await Promise.all([
      fetchMyAppointments(),
      fetchMyWishlist(),
      fetchMyEnquiries(),
    ]);
    if (apptRes.ok) setAppointments(apptRes.data);
    if (wishRes.ok) setWishlist(wishRes.data);
    if (enqRes.ok) setEnquiries(enqRes.data);
    setLoadingLists(false);
  }, []);

  useEffect(() => {
    void loadAccountData();
  }, [loadAccountData]);

  const handleCancelAppointment = async (appointmentId: string) => {
    setErrorMsg(null);
    setFeedback(null);
    const res = await cancelAppointment(appointmentId);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setAppointments((prev) =>
      prev.map((a) => (a.id === appointmentId ? res.data.appointment : a))
    );
    setFeedback('Appointment cancelled');
  };

  const handleRemoveWish = async (productId: string) => {
    const res = await removeWishlistItem(productId);
    if (res.ok) {
      setWishlist((prev) => prev.filter((w) => w.productId !== productId));
    }
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    const trimmedUserId = userIdInput.trim().toLowerCase();
    const res = await updateCustomerProfile({
      ...(trimmedUserId ? { userId: trimmedUserId } : {}),
      fullName,
      dateOfBirth: dobDisplay,
    });
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    onUserUpdated(res.data.user);
    setFeedback('Profile saved');
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    const res = await changeCustomerPassword({ currentPassword, newPassword });
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setFeedback('Password updated cleanly.');
  };

  const handleLogout = async () => {
    await logoutCustomer();
    onLoggedOut();
  };

  return (
    <div className="space-y-6">
      {/* Header Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex size-12 items-center justify-center rounded-full bg-brand-forest text-brand-forest-ink">
            <RiUser3Line className="size-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-title-3-semibold text-text-primary">{user.fullName}</h2>
            <p className="text-caption-1-regular text-text-secondary">
              {user.phoneNumber} · DOB {formatIsoDobToDisplay(user.dateOfBirth)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-separator-border px-4 text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
        >
          <RiLogoutBoxRLine className="size-4" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'appointments', label: 'My Appointments', Icon: RiCalendarCheckLine },
            { id: 'wishlist', label: 'Wishlist', Icon: RiHeartLine },
            { id: 'enquiries', label: 'My Enquiries', Icon: RiWhatsappLine },
            { id: 'profile', label: 'Profile & Security', Icon: RiUser3Line },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setTab(id);
                setFeedback(null);
                setErrorMsg(null);
              }}
              className={cx(
                'inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                active
                  ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                  : 'border-separator-border bg-background-primary-default text-text-secondary hover:text-text-primary'
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-border-error-default/35 bg-background-tertiary-error/25 px-4 py-3 text-caption-1-medium text-text-error-primary"
        >
          {errorMsg}
        </div>
      ) : null}

      {feedback ? (
        <div className="rounded-2xl border border-brand-gold/40 bg-background-secondary-default px-4 py-3 text-caption-1-medium text-text-primary">
          {feedback}
        </div>
      ) : null}

      {/* 1. My Appointments */}
      {tab === 'appointments' ? (
        <div className="space-y-4">
          {loadingLists ? (
            <div className="h-36 rounded-3xl bg-background-secondary-default" />
          ) : appointments.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {appointments.map((appt) => {
                const canCancel =
                  appt.status === 'Pending' ||
                  appt.status === 'Confirmed' ||
                  appt.status === 'Reschedule Requested';
                return (
                  <article
                    key={appt.id}
                    className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-caption-2-medium text-brand-gold-ink">
                          {appt.service?.category ?? 'Nail Studio'}
                        </span>
                        <h3 className="text-body-medium font-semibold text-text-primary">
                          {appt.service?.name ?? 'Studio Appointment'}
                        </h3>
                      </div>
                      <span className="rounded-full bg-background-secondary-default px-3 py-1 text-caption-2-medium text-text-primary">
                        {appt.status}
                      </span>
                    </div>

                    <p className="text-caption-1-regular text-text-secondary">
                      Requested: {formatStudioDateTime(appt.startAt)} IST
                      {appt.service ? ` · ${formatCurrency(appt.service.priceInr)} · ${appt.service.durationMinutes} mins` : ''}
                    </p>

                    {appt.proposedStartAt ? (
                      <p className="rounded-xl bg-background-secondary-default px-3 py-2 text-caption-1-medium text-brand-gold-ink">
                        Proposed reschedule: {formatStudioDateTime(appt.proposedStartAt)} IST
                      </p>
                    ) : null}

                    {appt.customerNotes ? (
                      <p className="text-caption-1-regular text-text-tertiary">
                        Notes: {appt.customerNotes}
                      </p>
                    ) : null}

                    {canCancel ? (
                      <div className="border-t border-separator-border pt-3">
                        <button
                          type="button"
                          onClick={() => void handleCancelAppointment(appt.id)}
                          className="cursor-pointer rounded text-caption-1-medium text-text-error-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                        >
                          Cancel appointment
                        </button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">No appointments requested yet</p>
              <p className="mt-1 text-caption-1-regular text-text-secondary">
                Choose a studio service and request your preferred date and time slot.
              </p>
              <Link
                href="/nail-studio"
                className="mt-4 inline-flex h-9 items-center rounded-full bg-brand-forest px-5 text-caption-1-medium text-brand-forest-ink"
              >
                Explore Nail Studio
              </Link>
            </div>
          )}
        </div>
      ) : null}

      {/* 2. Wishlist */}
      {tab === 'wishlist' ? (
        <div className="space-y-4">
          {wishlist.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {wishlist.map((item) =>
                item.product ? (
                  <div key={item.id} className="space-y-2">
                    <ProductCard product={item.product} />
                    <button
                      type="button"
                      onClick={() => void handleRemoveWish(item.productId)}
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-1 rounded-full border border-separator-border py-1.5 text-caption-2-medium text-text-secondary hover:text-text-primary"
                    >
                      <RiDeleteBinLine className="size-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : null
              )}
            </div>
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">Your wishlist is empty</p>
              <p className="mt-1 text-caption-1-regular text-text-secondary">
                Save Anti-Tarnish and 18K Gold-Plated pieces while browsing.
              </p>
              <Link
                href="/jewellery"
                className="mt-4 inline-flex h-9 items-center rounded-full bg-brand-forest px-5 text-caption-1-medium text-brand-forest-ink"
              >
                Browse Jewellery
              </Link>
            </div>
          )}
        </div>
      ) : null}

      {/* 3. My Enquiries */}
      {tab === 'enquiries' ? (
        <div className="space-y-3">
          {enquiries.length > 0 ? (
            enquiries.map((enq) => (
              <article
                key={enq.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-separator-border bg-background-primary-default p-4 shadow-xs"
              >
                <div>
                  <span className="text-caption-2-medium text-brand-gold-ink tabular-nums">
                    {enq.referenceCode}
                  </span>
                  <h3 className="text-body-medium font-semibold text-text-primary">
                    {enq.productName} — {enq.variantLabel}
                  </h3>
                  <p className="text-caption-1-regular text-text-secondary tabular-nums">
                    SKU: {enq.sku} · {formatCurrency(enq.priceInr)} ·{' '}
                    {formatStudioDateTime(enq.createdAt)}
                  </p>
                </div>
                <span className="rounded-full bg-background-secondary-default px-3 py-1 text-caption-1-medium text-text-primary">
                  {enq.status}
                </span>
              </article>
            ))
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">No WhatsApp enquiries recorded yet</p>
            </div>
          )}
        </div>
      ) : null}

      {/* 4. Profile & Change Password */}
      {tab === 'profile' ? (
        <div className="grid gap-6 md:grid-cols-2">
          <form
            onSubmit={handleProfileSave}
            className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-xs"
          >
            <h3 className="text-title-3-semibold text-text-primary">Personal Details</h3>
            <div className="space-y-1.5">
              <label htmlFor="prof-userid" className="block text-caption-1-medium text-text-primary">
                User ID
              </label>
              <input
                id="prof-userid"
                type="text"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="e.g. aarohi_mehta"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="prof-name" className="block text-caption-1-medium text-text-primary">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="prof-dob" className="block text-caption-1-medium text-text-primary">
                Date of Birth (DD-MM-YYYY)
              </label>
              <input
                id="prof-dob"
                type="text"
                required
                value={dobDisplay}
                onChange={(e) => setDobDisplay(e.target.value)}
                className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary tabular-nums focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
              />
            </div>
            <div className="space-y-1.5">
              <span className="block text-caption-1-medium text-text-tertiary">Phone Number</span>
              <p className="text-body-regular text-text-secondary">{user.phoneNumber}</p>
            </div>
            <button
              type="submit"
              className="inline-flex h-11 cursor-pointer items-center rounded-full bg-brand-forest px-5 text-xs font-semibold text-brand-forest-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              Save Profile
            </button>
          </form>

          <form
            onSubmit={handlePasswordChange}
            className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-title-3-semibold text-text-primary">Change Password</h3>
              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                className="inline-flex cursor-pointer items-center gap-1 rounded text-caption-1-medium text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                {showPasswords ? <RiEyeOffLine className="size-4" /> : <RiEyeLine className="size-4" />}
                <span>{showPasswords ? 'Hide' : 'Show'}</span>
              </button>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="curr-pw" className="block text-caption-1-medium text-text-primary">
                Current Password
              </label>
              <input
                id="curr-pw"
                type={showPasswords ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="new-pw" className="block text-caption-1-medium text-text-primary">
                New Password
              </label>
              <input
                id="new-pw"
                type={showPasswords ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 cursor-pointer items-center rounded-full bg-brand-forest px-5 text-xs font-semibold text-brand-forest-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              Update Password
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}

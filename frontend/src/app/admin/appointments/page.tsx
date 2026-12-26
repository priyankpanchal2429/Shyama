'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  RiCalendarCheckLine,
  RiCheckLine,
  RiCloseLine,
  RiTimeLine,
} from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import { useOnlineStatus } from '@/hooks/use-online-status';
import {
  fetchAdminAppointments,
  fetchAdminAvailabilityRules,
  updateAdminAppointmentStatus,
  updateAdminAvailabilityRules,
} from '@/lib/admin-api';
import {
  APPOINTMENT_STATUSES,
  formatCurrency,
  formatStudioDateTime,
  type AdminAppointmentRowDto,
  type AppointmentStatus,
  type AvailabilityRuleDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export default function AppointmentsModulePage() {
  const { hasPermission } = useAdminSession();
  const isOnline = useOnlineStatus();
  const canManage = hasPermission('appointments:manage') && isOnline;
  const canEditHours = hasPermission('settings:manage') && isOnline;

  const [appointments, setAppointments] = useState<AdminAppointmentRowDto[]>([]);
  const [availability, setAvailability] = useState<AvailabilityRuleDto | null>(null);
  const [statusFilter, setStatusFilter] = useState<'All' | AppointmentStatus>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [showHoursEditor, setShowHoursEditor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Proposal / Reschedule inline target
  const [proposeTargetId, setProposeTargetId] = useState<string | null>(null);
  const [proposedDate, setProposedDate] = useState('');
  const [proposedTime, setProposedTime] = useState('15:00');
  const [adminNotes, setAdminNotes] = useState('');
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayReason, setNewHolidayReason] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    const [apptRes, availRes] = await Promise.all([
      fetchAdminAppointments({
        status: statusFilter === 'All' ? undefined : statusFilter,
        date: dateFilter || undefined,
        limit: 50,
      }),
      fetchAdminAvailabilityRules(),
    ]);
    if (apptRes.ok) setAppointments(apptRes.data);
    if (availRes.ok) setAvailability(availRes.data.availability);
    setLoading(false);
  }, [statusFilter, dateFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleQuickAction = async (
    appointmentId: string,
    nextStatus: 'Confirmed' | 'Rejected' | 'Cancelled' | 'Completed'
  ) => {
    setErrorMsg(null);
    setFeedback(null);
    const res = await updateAdminAppointmentStatus(appointmentId, { status: nextStatus });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setFeedback(`Appointment updated to ${nextStatus}.`);
    void loadData();
  };

  const handleProposeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!proposeTargetId) return;
    setErrorMsg(null);
    setFeedback(null);

    const res = await updateAdminAppointmentStatus(proposeTargetId, {
      status: 'Reschedule Requested',
      proposedDate,
      proposedStartTime: proposedTime,
      adminNotes: adminNotes.trim() || undefined,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setProposeTargetId(null);
    setAdminNotes('');
    setFeedback('Alternative time proposal sent to customer.');
    void loadData();
  };

  const handleSaveAvailability = async () => {
    if (!availability) return;
    setErrorMsg(null);
    setFeedback(null);
    const res = await updateAdminAvailabilityRules({
      timezone: availability.timezone,
      weeklyHours: availability.weeklyHours,
      unavailableDates: availability.unavailableDates,
    });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    setAvailability(res.data.availability);
    setFeedback('Studio hours and holiday dates saved.');
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-1-semibold text-text-primary">Appointments</h1>
          <p className="text-caption-1-regular text-text-secondary">
            Review booking requests, prevent overlapping Confirmed slots, and configure hours.
          </p>
        </div>

        {canEditHours ? (
          <button
            type="button"
            onClick={() => setShowHoursEditor((v) => !v)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-separator-border px-4 text-caption-1-medium text-text-primary hover:bg-background-secondary-default"
          >
            <RiTimeLine className="size-4" aria-hidden="true" />
            <span>{showHoursEditor ? 'Hide Studio Hours' : 'Studio Hours & Holidays'}</span>
          </button>
        ) : null}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['All', ...APPOINTMENT_STATUSES] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={cx(
                'h-9 shrink-0 cursor-pointer rounded-full border px-3.5 text-caption-1-medium transition-colors',
                statusFilter === status
                  ? 'border-brand-forest bg-brand-forest text-brand-forest-ink'
                  : 'border-separator-border bg-background-primary-default text-text-secondary'
              )}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter appointments by date"
            className="h-9 rounded-full border border-separator-border bg-background-primary-default px-3.5 text-caption-1-medium tabular-nums"
          />
          {dateFilter ? (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              className="cursor-pointer text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              Clear
            </button>
          ) : null}
        </div>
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

      {/* Availability Rules & Holidays Editor */}
      {showHoursEditor && availability && canEditHours ? (
        <div className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-title-3-semibold text-text-primary">
              Weekly Hours &amp; Holidays ({availability.timezone})
            </h2>
            <button
              type="button"
              onClick={() => void handleSaveAvailability()}
              className="h-9 cursor-pointer rounded-full bg-brand-forest px-5 text-caption-1-medium text-brand-forest-ink"
            >
              Save Hours
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {availability.weeklyHours.map((day, idx) => (
              <div
                key={day.dayOfWeek}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-background-secondary-default p-3 text-caption-1-regular"
              >
                <label className="inline-flex cursor-pointer items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={day.isOpen}
                    onChange={(e) =>
                      setAvailability({
                        ...availability,
                        weeklyHours: availability.weeklyHours.map((d, i) =>
                          i === idx ? { ...d, isOpen: e.target.checked } : d
                        ),
                      })
                    }
                    className="size-4 accent-brand-forest"
                  />
                  <span>{DAY_NAMES[day.dayOfWeek]}</span>
                </label>

                <div className="flex items-center gap-1.5">
                  <input
                    type="time"
                    value={day.openTime}
                    onChange={(e) =>
                      setAvailability({
                        ...availability,
                        weeklyHours: availability.weeklyHours.map((d, i) =>
                          i === idx ? { ...d, openTime: e.target.value } : d
                        ),
                      })
                    }
                    className="h-8 rounded-xl border border-separator-border bg-background-primary-default px-2 text-caption-2-medium"
                  />
                  <span>&ndash;</span>
                  <input
                    type="time"
                    value={day.closeTime}
                    onChange={(e) =>
                      setAvailability({
                        ...availability,
                        weeklyHours: availability.weeklyHours.map((d, i) =>
                          i === idx ? { ...d, closeTime: e.target.value } : d
                        ),
                      })
                    }
                    className="h-8 rounded-xl border border-separator-border bg-background-primary-default px-2 text-caption-2-medium"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-separator-border pt-4">
            <p className="text-caption-1-semibold text-text-primary">Unavailable Dates / Holidays</p>
            <div className="flex flex-wrap gap-2">
              <input
                type="date"
                value={newHolidayDate}
                onChange={(e) => setNewHolidayDate(e.target.value)}
                className="h-9 rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
              />
              <input
                type="text"
                value={newHolidayReason}
                onChange={(e) => setNewHolidayReason(e.target.value)}
                placeholder="Holiday or pop-up reason"
                className="h-9 rounded-xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newHolidayDate) return;
                  setAvailability({
                    ...availability,
                    unavailableDates: [
                      ...availability.unavailableDates,
                      { date: newHolidayDate, reason: newHolidayReason.trim() || undefined },
                    ],
                  });
                  setNewHolidayDate('');
                  setNewHolidayReason('');
                }}
                className="h-9 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium"
              >
                Add Date
              </button>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {availability.unavailableDates.map((h) => (
                <span
                  key={h.date}
                  className="inline-flex items-center gap-1.5 rounded-full bg-background-secondary-default px-3 py-1 text-caption-2-medium"
                >
                  <span>
                    {h.date} {h.reason ? `(${h.reason})` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAvailability({
                        ...availability,
                        unavailableDates: availability.unavailableDates.filter(
                          (x) => x.date !== h.date
                        ),
                      })
                    }
                    className="cursor-pointer text-text-tertiary hover:text-text-primary"
                  >
                    <RiCloseLine className="size-3.5" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Appointment Request Cards */}
      {loading ? (
        <div className="h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
      ) : appointments.length > 0 ? (
        <div className="space-y-3">
          {appointments.map((appt) => (
            <article
              key={appt.id}
              className="rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-background-secondary-default px-3 py-0.5 text-[11px] font-semibold text-text-primary">
                      {appt.status}
                    </span>
                    <span className="text-caption-1-medium text-brand-gold-ink tabular-nums">
                      {formatStudioDateTime(appt.startAt)} &ndash;{' '}
                      {formatStudioDateTime(appt.endAt, undefined, { timeStyle: 'short' })} IST
                    </span>
                  </div>
                  <h2 className="text-body-medium font-semibold text-text-primary">
                    {appt.customer?.fullName ?? 'Client'} ({appt.customer?.phoneNumber ?? ''})
                  </h2>
                  <p className="text-caption-1-regular text-text-secondary">
                    {appt.service?.name ?? 'Studio Treatment'} ·{' '}
                    {appt.service ? formatCurrency(appt.service.priceInr) : ''} ·{' '}
                    {appt.service?.durationMinutes ?? 60} mins
                  </p>
                  {appt.customerNotes ? (
                    <p className="text-caption-1-regular text-text-tertiary">
                      Client Notes: {appt.customerNotes}
                    </p>
                  ) : null}
                </div>

                {canManage ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {appt.status !== 'Confirmed' && appt.status !== 'Completed' ? (
                      <button
                        type="button"
                        onClick={() => void handleQuickAction(appt.id, 'Confirmed')}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-brand-forest px-3.5 text-caption-2-medium text-brand-forest-ink"
                      >
                        <RiCheckLine className="size-3.5" aria-hidden="true" />
                        <span>Approve</span>
                      </button>
                    ) : null}
                    {appt.status === 'Confirmed' ? (
                      <button
                        type="button"
                        onClick={() => void handleQuickAction(appt.id, 'Completed')}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-brand-forest px-3.5 text-caption-2-medium text-brand-forest-ink"
                      >
                        <RiCalendarCheckLine className="size-3.5" aria-hidden="true" />
                        <span>Complete</span>
                      </button>
                    ) : null}
                    {appt.status === 'Pending' || appt.status === 'Confirmed' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setProposeTargetId(appt.id);
                          setProposedDate(appt.startAt.slice(0, 10));
                        }}
                        className="h-8 cursor-pointer rounded-full border border-separator-border px-3 text-caption-2-medium text-text-primary"
                      >
                        Propose Time
                      </button>
                    ) : null}
                    {appt.status === 'Pending' ? (
                      <button
                        type="button"
                        onClick={() => void handleQuickAction(appt.id, 'Rejected')}
                        className="h-8 cursor-pointer rounded-full border border-separator-border px-3 text-caption-2-medium text-red-600"
                      >
                        Reject
                      </button>
                    ) : null}
                    {appt.status !== 'Cancelled' && appt.status !== 'Completed' ? (
                      <button
                        type="button"
                        onClick={() => void handleQuickAction(appt.id, 'Cancelled')}
                        className="h-8 cursor-pointer rounded-full border border-separator-border px-3 text-caption-2-medium text-text-secondary"
                      >
                        Cancel
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {proposeTargetId === appt.id ? (
                <form
                  onSubmit={handleProposeSubmit}
                  className="grid gap-3 border-t border-separator-border pt-3 sm:grid-cols-4 items-end"
                >
                  <div>
                    <label className="text-[11px] text-text-secondary">Proposed Date</label>
                    <input
                      type="date"
                      required
                      value={proposedDate}
                      onChange={(e) => setProposedDate(e.target.value)}
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-2.5 text-caption-1-regular"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-text-secondary">Time (IST)</label>
                    <input
                      type="time"
                      required
                      value={proposedTime}
                      onChange={(e) => setProposedTime(e.target.value)}
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-2.5 text-caption-1-regular"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-text-secondary">Admin Note</label>
                    <input
                      type="text"
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Slot note"
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-secondary-default px-2.5 text-caption-1-regular"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="h-9 flex-1 cursor-pointer rounded-full bg-brand-forest text-caption-2-medium text-brand-forest-ink"
                    >
                      Send Proposal
                    </button>
                    <button
                      type="button"
                      onClick={() => setProposeTargetId(null)}
                      className="h-9 cursor-pointer rounded-full border border-separator-border px-3 text-caption-2-medium"
                    >
                      Close
                    </button>
                  </div>
                </form>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
          <p className="text-body-medium text-text-primary">No appointments found</p>
        </div>
      )}
    </div>
  );
}

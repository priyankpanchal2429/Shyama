'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RiAddLine, RiEditLine, RiMapPinLine } from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import { CloudinaryImageInput } from '@/components/admin/CloudinaryImageInput';
import { createAdminEvent, fetchAdminEvents, updateAdminEvent } from '@/lib/admin-api';
import {
  EVENT_STATUSES,
  formatEventDateDdMmmYy,
  formatTimeRange12Hour,
  JEWELLERY_COLLECTIONS,
  type EventStatus,
  type JewelleryCollection,
  type PopUpEventDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function EventsModulePage() {
  const { hasPermission } = useAdminSession();
  const canManage = hasPermission('events:manage');

  const [events, setEvents] = useState<PopUpEventDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('11:00');
  const [endTime, setEndTime] = useState('20:00');
  const [venue, setVenue] = useState('');
  const [address, setAddress] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [featuredCollections, setFeaturedCollections] = useState<JewelleryCollection[]>([
    ...JEWELLERY_COLLECTIONS,
  ]);
  const [status, setStatus] = useState<EventStatus>('Upcoming');
  const [isPublished, setIsPublished] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminEvents();
    if (res.ok) setEvents(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setStartDate('');
    setEndDate('');
    setStartTime('11:00');
    setEndTime('20:00');
    setVenue('');
    setAddress('');
    setGoogleMapsUrl('');
    setImages([]);
    setFeaturedCollections([...JEWELLERY_COLLECTIONS]);
    setStatus('Upcoming');
    setIsPublished(true);
    setShowForm(true);
    setErrorMsg(null);
  };

  const openEdit = (evt: PopUpEventDto) => {
    setEditingId(evt.id);
    setTitle(evt.title);
    setStartDate(evt.startDate);
    setEndDate(evt.endDate);
    setStartTime(evt.startTime);
    setEndTime(evt.endTime);
    setVenue(evt.venue);
    setAddress(evt.address);
    setGoogleMapsUrl(evt.googleMapsUrl);
    setImages([...evt.images]);
    setFeaturedCollections([...evt.featuredCollections]);
    setStatus(evt.status);
    setIsPublished(evt.isPublished);
    setShowForm(true);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const payload = {
      title,
      startDate,
      endDate,
      startTime,
      endTime,
      venue,
      address,
      googleMapsUrl,
      images,
      featuredCollections,
      status,
      isPublished,
    };

    const res = editingId ? await updateAdminEvent(editingId, payload) : await createAdminEvent(payload);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }

    setShowForm(false);
    void load();
  };

  const toggleCollection = (col: JewelleryCollection) => {
    setFeaturedCollections((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-1-semibold text-text-primary">Pop-up Events</h1>
          <p className="text-caption-1-regular text-text-secondary">
            Manage weekend pop-up venues, dates, opening times, Maps links, and publishing state.
          </p>
        </div>

        {canManage ? (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-brand-forest px-5 text-caption-1-medium text-brand-forest-ink"
          >
            <RiAddLine className="size-4" aria-hidden="true" />
            <span>Create Pop-up Event</span>
          </button>
        ) : null}
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-caption-1-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      ) : null}

      {showForm && canManage ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-separator-border pb-3">
            <h2 className="text-title-3-semibold text-text-primary">
              {editingId ? 'Edit Pop-up Event' : 'New Pop-up Event'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer text-caption-1-medium text-text-secondary"
            >
              Close
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              >
                {EVENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">End Date</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Opens (IST)</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Closes (IST)</label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3 text-caption-1-regular"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Venue</label>
              <input
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Pali Hill Courtyard"
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Google Maps URL</label>
              <input
                type="url"
                required
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                placeholder="https://maps.google.com"
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">Full Address</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
            />
          </div>

          <CloudinaryImageInput folder="events" images={images} onChange={setImages} />

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap gap-4 text-caption-1-medium">
              {JEWELLERY_COLLECTIONS.map((col) => (
                <label key={col} className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={featuredCollections.includes(col)}
                    onChange={() => toggleCollection(col)}
                    className="size-4 accent-brand-forest"
                  />
                  <span>{col}</span>
                </label>
              ))}
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="size-4 accent-brand-forest"
                />
                <span>Published</span>
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex h-10 cursor-pointer items-center rounded-full bg-brand-forest px-6 text-caption-1-medium text-brand-forest-ink"
            >
              {editingId ? 'Save Event' : 'Publish Event'}
            </button>
          </div>
        </form>
      ) : null}

      {loading ? (
        <div className="h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
      ) : events.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {events.map((evt) => (
            <article
              key={evt.id}
              className="flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs space-y-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-background-secondary-default px-3 py-0.5 text-xs font-semibold">
                    {evt.status} · {evt.isPublished ? 'Published' : 'Draft'}
                  </span>
                  <span className="text-caption-2-regular text-text-tertiary tabular-nums">
                    {formatEventDateDdMmmYy(evt.startDate)} – {formatEventDateDdMmmYy(evt.endDate)}
                  </span>
                </div>
                <h3 className="mt-2 text-body-medium font-semibold text-text-primary">
                  {evt.title}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-caption-1-regular text-text-secondary tabular-nums">
                  <RiMapPinLine className="size-4 shrink-0 text-brand-gold-ink" aria-hidden="true" />
                  <span>
                    {evt.venue} · {formatTimeRange12Hour(evt.startTime, evt.endTime)}
                  </span>
                </p>
              </div>

              {canManage ? (
                <div className="flex justify-end gap-2 border-t border-separator-border pt-3">
                  <button
                    type="button"
                    onClick={() => openEdit(evt)}
                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-full border border-separator-border px-3.5 text-caption-2-medium"
                  >
                    <RiEditLine className="size-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void updateAdminEvent(evt.id, { isPublished: !evt.isPublished }).then(() =>
                        load()
                      )
                    }
                    className={cx(
                      'h-9 cursor-pointer rounded-full border border-separator-border px-3.5 text-caption-2-medium transition-colors',
                      evt.isPublished ? 'text-text-secondary' : 'text-brand-gold-ink'
                    )}
                  >
                    {evt.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
          <p className="text-body-medium text-text-primary">No pop-up events created yet</p>
        </div>
      )}
    </div>
  );
}

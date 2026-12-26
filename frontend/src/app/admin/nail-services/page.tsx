'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RiAddLine, RiDeleteBinLine, RiEditLine } from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import { CloudinaryImageInput } from '@/components/admin/CloudinaryImageInput';
import {
  createAdminNailService,
  deleteAdminNailService,
  fetchAdminNailServices,
  updateAdminNailService,
} from '@/lib/admin-api';
import { formatCurrency, type NailServiceDto } from '@shyama/shared';

export default function NailServicesModulePage() {
  const { hasPermission } = useAdminSession();
  const canManage = hasPermission('services:manage');

  const [services, setServices] = useState<NailServiceDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Gel Extensions');
  const [description, setDescription] = useState('');
  const [priceInr, setPriceInr] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [images, setImages] = useState<string[]>([]);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isPublished, setIsPublished] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminNailServices();
    if (res.ok) setServices(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('Gel Extensions');
    setDescription('');
    setPriceInr('');
    setDurationMinutes('60');
    setImages([]);
    setIsAvailable(true);
    setIsPublished(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const payload = {
      name,
      category,
      description,
      priceInr: Number(priceInr),
      durationMinutes: Number(durationMinutes),
      images,
      isAvailable,
      isPublished,
      sortOrder: 0,
    };

    const res = editingId
      ? await updateAdminNailService(editingId, payload)
      : await createAdminNailService(payload);

    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }

    resetForm();
    void load();
  };

  const handleEdit = (svc: NailServiceDto) => {
    setEditingId(svc.id);
    setName(svc.name);
    setCategory(svc.category);
    setDescription(svc.description);
    setPriceInr(String(svc.priceInr));
    setDurationMinutes(String(svc.durationMinutes));
    setImages([...svc.images]);
    setIsAvailable(svc.isAvailable);
    setIsPublished(svc.isPublished);
  };

  const handleDelete = async (id: string) => {
    const res = await deleteAdminNailService(id);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    void load();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-title-1-semibold text-text-primary">Nail Services</h1>
        <p className="text-caption-1-regular text-text-secondary">
          Configure private nail studio treatments, INR pricing, duration, and visibility.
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

      <div className="grid gap-6 lg:grid-cols-12">
        {canManage ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="text-title-3-semibold text-text-primary">
              {editingId ? 'Edit Nail Service' : 'Add Nail Service'}
            </h2>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium text-text-primary">Service Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium text-text-primary">Category</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Gel Extensions"
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-caption-1-medium text-text-primary">Price (INR)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-caption-1-medium text-text-primary">
                  Duration (mins)
                </label>
                <input
                  type="number"
                  required
                  min={15}
                  max={480}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular tabular-nums"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium text-text-primary">Description</label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-2xl border border-separator-border bg-background-secondary-default p-3 text-body-regular"
              />
            </div>

            <CloudinaryImageInput folder="nail-services" images={images} onChange={setImages} />

            <div className="flex flex-wrap gap-4 pt-1 text-caption-1-medium">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="size-4 accent-brand-forest"
                />
                <span>Bookable</span>
              </label>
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

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-forest px-4 text-caption-1-medium text-brand-forest-ink"
              >
                <RiAddLine className="size-4" aria-hidden="true" />
                <span>{editingId ? 'Save Changes' : 'Add Service'}</span>
              </button>
              {editingId ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-10 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium text-text-secondary"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        ) : null}

        <div className={canManage ? 'lg:col-span-7 space-y-3' : 'lg:col-span-12 space-y-3'}>
          {loading ? (
            <div className="h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
          ) : services.length > 0 ? (
            services.map((svc) => (
              <article
                key={svc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-separator-border bg-background-primary-default p-4 shadow-xs"
              >
                <div>
                  <span className="text-caption-2-medium text-brand-gold-ink">{svc.category}</span>
                  <h3 className="text-body-medium font-semibold text-text-primary">{svc.name}</h3>
                  <p className="text-caption-1-regular text-text-secondary tabular-nums">
                    {formatCurrency(svc.priceInr)} · {svc.durationMinutes} mins ·{' '}
                    {svc.isPublished ? 'Published' : 'Draft'}
                  </p>
                </div>
                {canManage ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(svc)}
                      aria-label={`Edit ${svc.name}`}
                      className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-separator-border"
                    >
                      <RiEditLine className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(svc.id)}
                      aria-label={`Delete ${svc.name}`}
                      className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-separator-border text-red-600"
                    >
                      <RiDeleteBinLine className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </article>
            ))
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">No nail services added yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

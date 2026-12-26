'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RiAddLine, RiDeleteBinLine, RiEditLine } from '@remixicon/react';
import { CloudinaryImageInput } from '@/components/admin/CloudinaryImageInput';
import {
  createAdminGalleryItem,
  deleteAdminGalleryItem,
  fetchAdminGallery,
  updateAdminGalleryItem,
} from '@/lib/admin-api';
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
  type GalleryItemDto,
} from '@shyama/shared';

export default function GalleryModulePage() {
  const [items, setItems] = useState<GalleryItemDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('Jewellery');
  const [caption, setCaption] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState('0');
  const [isPublished, setIsPublished] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminGallery();
    if (res.ok) setItems(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCategory('Jewellery');
    setCaption('');
    setImages([]);
    setSortOrder('0');
    setIsPublished(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!images[0]) {
      setErrorMsg('Upload or paste a gallery image URL.');
      return;
    }

    const payload = {
      title,
      category,
      imageUrl: images[0],
      caption: caption.trim() || undefined,
      sortOrder: Number(sortOrder) || 0,
      isPublished,
    };

    const res = editingId
      ? await updateAdminGalleryItem(editingId, payload)
      : await createAdminGalleryItem(payload);

    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }

    resetForm();
    void load();
  };

  const handleEdit = (item: GalleryItemDto) => {
    setEditingId(item.id);
    setTitle(item.title);
    setCategory(item.category);
    setCaption(item.caption ?? '');
    setImages([item.imageUrl]);
    setSortOrder(String(item.sortOrder));
    setIsPublished(item.isPublished);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-title-1-semibold text-text-primary">Editorial Gallery</h1>
        <p className="text-caption-1-regular text-text-secondary">
          Curate Nail Art, Jewellery, Studio, and Pop-up Events photography manually.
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
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs lg:col-span-5"
        >
          <h2 className="text-title-3-semibold text-text-primary">
            {editingId ? 'Edit Gallery Item' : 'Add Gallery Item'}
          </h2>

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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GalleryCategory)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3 text-body-regular"
              >
                {GALLERY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Sort Order</label>
              <input
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3 text-body-regular tabular-nums"
              />
            </div>
          </div>

          <CloudinaryImageInput folder="gallery" images={images} onChange={setImages} single />

          <div className="space-y-1.5">
            <label className="block text-caption-1-medium">Caption</label>
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-caption-1-medium">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="size-4 accent-brand-forest"
            />
            <span>Published on Customer App</span>
          </label>

          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-forest text-caption-1-medium text-brand-forest-ink"
            >
              <RiAddLine className="size-4" aria-hidden="true" />
              <span>{editingId ? 'Save Changes' : 'Add Photo'}</span>
            </button>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="h-10 cursor-pointer rounded-full border border-separator-border px-4 text-caption-1-medium"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>

        <div className="grid grid-cols-2 gap-4 lg:col-span-7">
          {loading ? (
            <div className="col-span-2 h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
          ) : items.length > 0 ? (
            items.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-3xl border border-separator-border bg-background-primary-default shadow-xs"
              >
                <div className="h-40 bg-background-secondary-default">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.imageUrl} alt={item.title} className="size-full object-cover" />
                </div>
                <div className="p-3.5 space-y-2">
                  <div>
                    <span className="text-caption-2-medium text-brand-gold-ink">
                      {item.category} · {item.isPublished ? 'Live' : 'Hidden'}
                    </span>
                    <h3 className="truncate text-body-medium font-semibold text-text-primary">
                      {item.title}
                    </h3>
                  </div>
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      aria-label={`Edit ${item.title}`}
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-separator-border"
                    >
                      <RiEditLine className="size-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteAdminGalleryItem(item.id).then(() => load())}
                      aria-label={`Delete ${item.title}`}
                      className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-separator-border text-red-600"
                    >
                      <RiDeleteBinLine className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="col-span-2 rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">No gallery items added yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

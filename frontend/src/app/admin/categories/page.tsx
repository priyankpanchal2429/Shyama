'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RiAddLine, RiDeleteBinLine, RiEditLine } from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from '@/lib/admin-api';
import type { CategoryDto } from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function CategoriesModulePage() {
  const { hasPermission } = useAdminSession();
  const canManage = hasPermission('categories:manage');

  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminCategories();
    if (res.ok) setCategories(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setSortOrder('0');
    setIsActive(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const payload = {
      name,
      description: description.trim() || undefined,
      sortOrder: Number(sortOrder) || 0,
      isActive,
    };

    const res = editingId
      ? await updateAdminCategory(editingId, payload)
      : await createAdminCategory(payload);

    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }

    resetForm();
    void load();
  };

  const handleEdit = (cat: CategoryDto) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description ?? '');
    setSortOrder(String(cat.sortOrder));
    setIsActive(cat.isActive);
  };

  const handleDelete = async (id: string) => {
    setErrorMsg(null);
    const res = await deleteAdminCategory(id);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    void load();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-1-semibold text-text-primary">Product Categories</h1>
          <p className="text-caption-1-regular text-text-secondary">
            Configure earrings, necklaces, bracelets, rings, and custom jewellery categories.
          </p>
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

      <div className="grid gap-6 lg:grid-cols-12">
        {canManage ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="text-title-3-semibold text-text-primary">
              {editingId ? 'Edit Category' : 'Add Category'}
            </h2>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium text-text-primary">Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Earrings"
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium text-text-primary">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional category summary"
                className="w-full rounded-2xl border border-separator-border bg-background-secondary-default p-3 text-body-regular text-text-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-caption-1-medium text-text-primary">Sort Order</label>
                <input
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary tabular-nums focus:outline-none"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex cursor-pointer items-center gap-2 text-caption-1-medium text-text-primary">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="size-4 accent-brand-forest"
                  />
                  <span>Active</span>
                </label>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-forest px-4 text-caption-1-medium text-brand-forest-ink"
              >
                <RiAddLine className="size-4" aria-hidden="true" />
                <span>{editingId ? 'Save Changes' : 'Create Category'}</span>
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

        <div className={cx('space-y-3', canManage ? 'lg:col-span-7' : 'lg:col-span-12')}>
          {loading ? (
            <div className="h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
          ) : categories.length > 0 ? (
            categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-separator-border bg-background-primary-default p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-body-medium font-semibold text-text-primary">{cat.name}</h3>
                    <span className="rounded-full bg-background-secondary-default px-2.5 py-0.5 text-[11px] font-medium text-text-secondary">
                      /{cat.slug}
                    </span>
                    <span
                      className={cx(
                        'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                        cat.isActive
                          ? 'bg-brand-forest/15 text-brand-forest dark:bg-brand-gold/20 dark:text-brand-gold'
                          : 'bg-background-secondary-default text-text-tertiary'
                      )}
                    >
                      {cat.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  {cat.description ? (
                    <p className="mt-1 text-caption-1-regular text-text-secondary">
                      {cat.description}
                    </p>
                  ) : null}
                </div>

                {canManage ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(cat)}
                      aria-label={`Edit ${cat.name}`}
                      className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-separator-border text-text-secondary hover:text-text-primary"
                    >
                      <RiEditLine className="size-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(cat.id)}
                      aria-label={`Delete ${cat.name}`}
                      className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-separator-border text-red-600 hover:bg-red-500/10 dark:text-red-400"
                    >
                      <RiDeleteBinLine className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
              <p className="text-body-medium text-text-primary">No categories created yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

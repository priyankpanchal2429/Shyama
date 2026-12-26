'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  RiAddLine,
  RiArchiveLine,
  RiDeleteBinLine,
  RiEditLine,
  RiRefreshLine,
  RiSearchLine,
} from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import { CloudinaryImageInput } from '@/components/admin/CloudinaryImageInput';
import {
  archiveAdminProduct,
  createAdminProduct,
  fetchAdminCategories,
  fetchAdminProducts,
  restoreAdminProduct,
  updateAdminProduct,
} from '@/lib/admin-api';
import {
  formatCurrency,
  JEWELLERY_COLLECTIONS,
  type CategoryDto,
  type JewelleryCollection,
  type ProductDto,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

interface VariantDraft {
  id?: string;
  sku: string;
  label: string;
  priceInr: string;
  salePriceInr: string;
  initialStock: string;
  isActive: boolean;
}

const EMPTY_VARIANT: VariantDraft = {
  sku: '',
  label: 'Standard',
  priceInr: '',
  salePriceInr: '',
  initialStock: '5',
  isActive: true,
};

export default function ProductsModulePage() {
  const { hasPermission } = useAdminSession();
  const canManage = hasPermission('products:manage');

  const [products, setProducts] = useState<ProductDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [search, setSearch] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [collection, setCollection] = useState<JewelleryCollection>(JEWELLERY_COLLECTIONS[0]);
  const [categoryId, setCategoryId] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(true);
  const [variants, setVariants] = useState<VariantDraft[]>([{ ...EMPTY_VARIANT }]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [prodRes, catRes] = await Promise.all([
      fetchAdminProducts({ limit: 50, search, includeArchived }),
      fetchAdminCategories(),
    ]);
    if (prodRes.ok) setProducts(prodRes.data);
    if (catRes.ok) {
      setCategories(catRes.data);
      if (!categoryId && catRes.data[0]) {
        setCategoryId(catRes.data[0].id);
      }
    }
    setLoading(false);
  }, [search, includeArchived, categoryId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 150);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const openCreateForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setCollection(JEWELLERY_COLLECTIONS[0]);
    setCategoryId(categories[0]?.id ?? '');
    setImages([]);
    setIsPublished(true);
    setVariants([{ ...EMPTY_VARIANT }]);
    setShowForm(true);
    setErrorMsg(null);
  };

  const openEditForm = (product: ProductDto) => {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description);
    setCollection(product.collection);
    setCategoryId(product.categoryId);
    setImages([...product.images]);
    setIsPublished(product.isPublished);
    setVariants(
      product.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        label: v.label,
        priceInr: String(v.priceInr),
        salePriceInr: v.salePriceInr !== undefined ? String(v.salePriceInr) : '',
        initialStock: '0',
        isActive: v.isActive,
      }))
    );
    setShowForm(true);
    setErrorMsg(null);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsedVariants = variants.map((v) => ({
      ...(v.id ? { id: v.id } : {}),
      sku: v.sku,
      label: v.label,
      attributes: {},
      priceInr: Number(v.priceInr),
      ...(v.salePriceInr.trim() ? { salePriceInr: Number(v.salePriceInr) } : {}),
      isActive: v.isActive,
      ...(!editingId ? { initialStock: Number(v.initialStock) || 0 } : {}),
    }));

    const payload = {
      name,
      description,
      collection,
      categoryId,
      images,
      specifications: {},
      variants: parsedVariants,
      isPublished,
    };

    const res = editingId
      ? await updateAdminProduct(editingId, payload)
      : await createAdminProduct(payload);

    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }

    setShowForm(false);
    void loadData();
  };

  const handleArchiveToggle = async (product: ProductDto) => {
    setErrorMsg(null);
    const res = product.isArchived
      ? await restoreAdminProduct(product.id)
      : await archiveAdminProduct(product.id);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    void loadData();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-title-1-semibold text-text-primary">Jewellery Products</h1>
          <p className="text-caption-1-regular text-text-secondary">
            Manage SKUs, INR pricing, collections, Cloudinary photos, and publishing state.
          </p>
        </div>

        {canManage ? (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-brand-forest px-5 text-caption-1-medium text-brand-forest-ink"
          >
            <RiAddLine className="size-4" aria-hidden="true" />
            <span>Add Product</span>
          </button>
        ) : null}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-full border border-separator-border bg-background-primary-default px-3.5">
          <RiSearchLine className="size-4 text-text-tertiary" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or SKU"
            className="w-full bg-transparent text-caption-1-regular text-text-primary focus:outline-none"
          />
        </label>

        <label className="inline-flex cursor-pointer items-center gap-2 text-caption-1-medium text-text-secondary">
          <input
            type="checkbox"
            checked={includeArchived}
            onChange={(e) => setIncludeArchived(e.target.checked)}
            className="size-4 accent-brand-forest"
          />
          <span>Show archived</span>
        </label>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-caption-1-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      ) : null}

      {/* Create / Edit Product Form */}
      {showForm && canManage ? (
        <form
          onSubmit={handleSaveProduct}
          className="space-y-5 rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-separator-border pb-3">
            <h2 className="text-title-3-semibold text-text-primary">
              {editingId ? 'Edit Product' : 'Create New Jewellery Product'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer text-caption-1-medium text-text-secondary hover:text-text-primary"
            >
              Close
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block text-caption-1-medium text-text-primary">Product Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium text-text-primary">Collection</label>
              <select
                value={collection}
                onChange={(e) => setCollection(e.target.value as JewelleryCollection)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:outline-none"
              >
                {JEWELLERY_COLLECTIONS.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium text-text-primary">Category</label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-caption-1-medium text-text-primary">Description</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-2xl border border-separator-border bg-background-secondary-default p-3 text-body-regular text-text-primary focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-caption-1-medium text-text-primary">Product Images</label>
            <CloudinaryImageInput folder="products" images={images} onChange={setImages} />
          </div>

          {/* Variants Editor */}
          <div className="space-y-3 rounded-2xl bg-background-secondary-default p-4">
            <div className="flex items-center justify-between">
              <span className="text-caption-1-semibold text-text-primary">Variants &amp; SKUs</span>
              <button
                type="button"
                onClick={() => setVariants((prev) => [...prev, { ...EMPTY_VARIANT }])}
                className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-separator-border bg-background-primary-default px-3 text-caption-2-medium text-text-primary"
              >
                <RiAddLine className="size-3.5" aria-hidden="true" />
                <span>Add Variant</span>
              </button>
            </div>

            {variants.map((variant, idx) => (
              <div key={idx} className="grid gap-2 sm:grid-cols-6 items-end">
                <div>
                  <label className="text-[11px] text-text-secondary">SKU</label>
                  <input
                    type="text"
                    required
                    value={variant.sku}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((v, i) => (i === idx ? { ...v, sku: e.target.value } : v))
                      )
                    }
                    placeholder="SHY-EAR-01"
                    className="h-9 w-full rounded-xl border border-separator-border bg-background-primary-default px-3 text-caption-1-regular uppercase"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-text-secondary">Label</label>
                  <input
                    type="text"
                    required
                    value={variant.label}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((v, i) => (i === idx ? { ...v, label: e.target.value } : v))
                      )
                    }
                    placeholder="Size 6"
                    className="h-9 w-full rounded-xl border border-separator-border bg-background-primary-default px-3 text-caption-1-regular"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-text-secondary">Price (INR)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={variant.priceInr}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((v, i) => (i === idx ? { ...v, priceInr: e.target.value } : v))
                      )
                    }
                    className="h-9 w-full rounded-xl border border-separator-border bg-background-primary-default px-3 text-caption-1-regular tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-text-secondary">Sale Price</label>
                  <input
                    type="number"
                    min={0}
                    value={variant.salePriceInr}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((v, i) =>
                          i === idx ? { ...v, salePriceInr: e.target.value } : v
                        )
                      )
                    }
                    className="h-9 w-full rounded-xl border border-separator-border bg-background-primary-default px-3 text-caption-1-regular tabular-nums"
                  />
                </div>
                {!editingId ? (
                  <div>
                    <label className="text-[11px] text-text-secondary">Initial Stock</label>
                    <input
                      type="number"
                      min={0}
                      value={variant.initialStock}
                      onChange={(e) =>
                        setVariants((prev) =>
                          prev.map((v, i) =>
                            i === idx ? { ...v, initialStock: e.target.value } : v
                          )
                        )
                      }
                      className="h-9 w-full rounded-xl border border-separator-border bg-background-primary-default px-3 text-caption-1-regular tabular-nums"
                    />
                  </div>
                ) : (
                  <div className="text-caption-2-regular text-text-tertiary pb-2">
                    Manage stock in Inventory
                  </div>
                )}

                <div className="flex items-center justify-end gap-2">
                  {variants.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setVariants((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Remove variant"
                      className="flex size-9 cursor-pointer items-center justify-center rounded-xl border border-separator-border text-red-600"
                    >
                      <RiDeleteBinLine className="size-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-caption-1-medium text-text-primary">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="size-4 accent-brand-forest"
              />
              <span>Publish immediately on Customer Storefront</span>
            </label>

            <button
              type="submit"
              className="inline-flex h-10 cursor-pointer items-center rounded-full bg-brand-forest px-6 text-caption-1-medium text-brand-forest-ink"
            >
              {editingId ? 'Save Product' : 'Create Product'}
            </button>
          </div>
        </form>
      ) : null}

      {/* Product Cards / Rows */}
      {loading ? (
        <div className="h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
      ) : products.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {products.map((prod) => (
            <article
              key={prod.id}
              className="flex flex-col justify-between rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-caption-2-medium text-brand-gold-ink">{prod.collection}</span>
                  <h3 className="text-body-medium font-semibold text-text-primary">{prod.name}</h3>
                  <p className="text-caption-1-regular text-text-secondary">
                    {prod.variants.length} variant(s) ·{' '}
                    {prod.variants[0] ? formatCurrency(prod.variants[0].priceInr) : 'No price'}
                  </p>
                </div>
                <span
                  className={cx(
                    'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                    prod.isArchived
                      ? 'bg-red-500/15 text-red-700 dark:text-red-300'
                      : prod.isPublished
                        ? 'bg-brand-forest/15 text-brand-forest dark:bg-brand-gold/20 dark:text-brand-gold'
                        : 'bg-background-secondary-default text-text-tertiary'
                  )}
                >
                  {prod.isArchived ? 'Archived' : prod.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>

              {canManage ? (
                <div className="flex items-center justify-end gap-2 border-t border-separator-border pt-3">
                  <button
                    type="button"
                    onClick={() => openEditForm(prod)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-separator-border px-3 text-caption-2-medium text-text-primary hover:bg-background-secondary-default"
                  >
                    <RiEditLine className="size-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleArchiveToggle(prod)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-separator-border px-3 text-caption-2-medium text-text-secondary hover:text-text-primary"
                  >
                    {prod.isArchived ? (
                      <>
                        <RiRefreshLine className="size-3.5" aria-hidden="true" />
                        <span>Restore</span>
                      </>
                    ) : (
                      <>
                        <RiArchiveLine className="size-3.5" aria-hidden="true" />
                        <span>Archive</span>
                      </>
                    )}
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
          <p className="text-body-medium text-text-primary">No products added yet</p>
        </div>
      )}
    </div>
  );
}

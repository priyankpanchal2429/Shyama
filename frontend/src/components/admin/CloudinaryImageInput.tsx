'use client';

import { useState } from 'react';
import { RiAddLine, RiCloseLine, RiUploadCloud2Line } from '@remixicon/react';
import { uploadImageWithCloudinarySignature } from '@/lib/admin-api';

interface CloudinaryImageInputProps {
  folder: 'products' | 'nail-services' | 'nail-portfolio' | 'events' | 'gallery' | 'brand';
  images: string[];
  onChange: (nextImages: string[]) => void;
  single?: boolean;
}

export function CloudinaryImageInput({
  folder,
  images,
  onChange,
  single = false,
}: CloudinaryImageInputProps) {
  const [urlDraft, setUrlDraft] = useState('');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileChange = async (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (!file) return;
    setErrorMsg(null);
    setUploading(true);
    const res = await uploadImageWithCloudinarySignature(file, folder);
    setUploading(false);
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    onChange(single ? [res.data.url] : [...images, res.data.url]);
  };

  const handleAddUrl = () => {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    setErrorMsg(null);
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        throw new Error('Invalid protocol');
      }
    } catch {
      setErrorMsg('Enter a valid https:// image URL');
      return;
    }
    onChange(single ? [trimmed] : [...images, trimmed]);
    setUrlDraft('');
  };

  const removeAt = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-separator-border bg-background-secondary-default px-3.5 text-caption-1-medium text-text-primary hover:bg-background-primary-default">
          <RiUploadCloud2Line className="size-4" aria-hidden="true" />
          <span>{uploading ? 'Uploading...' : 'Upload to Cloudinary'}</span>
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => void handleFileChange(e.target.files)}
            className="hidden"
          />
        </label>

        <div className="flex flex-1 items-center gap-1.5 min-w-[200px]">
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="Or paste image URL (https://...)"
            className="h-9 flex-1 rounded-full border border-separator-border bg-background-secondary-default px-3.5 text-caption-1-regular text-text-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            aria-label="Add image URL"
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand-forest text-brand-forest-ink"
          >
            <RiAddLine className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {errorMsg ? (
        <p className="text-caption-1-regular text-red-600 dark:text-red-400">{errorMsg}</p>
      ) : null}

      {images.length > 0 ? (
        <div className="flex flex-wrap gap-2.5">
          {images.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              className="group relative size-16 overflow-hidden rounded-xl border border-separator-border bg-background-secondary-default"
            >
              {/* Native img handles arbitrary Cloudinary or external preview URLs safely inside Admin console */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="Uploaded preview" className="size-full object-cover" />
              <button
                type="button"
                onClick={() => removeAt(idx)}
                aria-label="Remove image"
                className="absolute right-1 top-1 flex size-5 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white"
              >
                <RiCloseLine className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

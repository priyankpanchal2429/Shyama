'use client';

import Image from 'next/image';
import { RiGalleryLine } from '@remixicon/react';
import type { GalleryItemDto } from '@shyama/shared';

export function GalleryGrid({
  items,
  emptyMessage = 'Curated studio photography will appear here once published.',
}: {
  items: GalleryItemDto[];
  emptyMessage?: string;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-separator-border bg-background-secondary-default p-8 text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-background-primary-default text-brand-gold-ink shadow-2xs">
          <RiGalleryLine className="size-6" aria-hidden="true" />
        </div>
        <p className="text-body-medium text-text-primary">Editorial Gallery</p>
        <p className="mt-1 text-caption-1-regular text-text-secondary">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 lg:gap-5">
      {items.map((item) => (
        <figure
          key={item.id}
          className="group overflow-hidden rounded-3xl border border-separator-border bg-background-primary-default shadow-xs"
        >
          <div className="relative h-48 bg-background-secondary-default sm:h-56">
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <figcaption className="p-3.5">
            <span className="text-caption-2-medium text-brand-gold-ink">{item.category}</span>
            <p className="mt-0.5 truncate text-body-medium font-semibold text-text-primary">
              {item.title}
            </p>
            {item.caption ? (
              <p className="mt-0.5 line-clamp-1 text-caption-1-regular text-text-secondary">
                {item.caption}
              </p>
            ) : null}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

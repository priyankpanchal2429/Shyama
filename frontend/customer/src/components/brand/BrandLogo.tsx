import Image from 'next/image';
import Link from 'next/link';
import { BRAND_METADATA } from '@shyama/shared';

interface BrandLogoProps {
  src?: string;
  alt?: string;
  href?: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

/**
 * Renders the official Shyama Nails & Jewels logo without distortion or recoloring.
 * Accepts dynamic URL overrides so the transparent PNG/SVG asset can be swapped seamlessly.
 */
export function BrandLogo({
  src = process.env.NEXT_PUBLIC_BRAND_LOGO_URL ?? BRAND_METADATA.defaultLogoPath,
  alt = BRAND_METADATA.businessName,
  href = '/',
  className = '',
  width = 180,
  height = 48,
  priority = false,
}: BrandLogoProps) {
  const image = (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      priority={priority}
      className={`h-auto w-auto max-h-12 object-contain ${className}`.trim()}
    />
  );

  if (!href) return image;
  return (
    <Link href={href} className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-gold">
      {image}
    </Link>
  );
}

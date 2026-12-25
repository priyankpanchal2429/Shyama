import Image from 'next/image';
import Link from 'next/link';
import { BRAND_METADATA } from '@shyama/shared';

interface BrandLogoProps {
  src?: string;
  alt?: string;
  href?: string;
  className?: string;
}

export function BrandLogo({
  src = process.env.NEXT_PUBLIC_BRAND_LOGO_URL ?? BRAND_METADATA.defaultLogoPath,
  alt = BRAND_METADATA.adminAppName,
  href = '/',
  className = '',
}: BrandLogoProps) {
  const image = (
    <Image
      src={src}
      alt={alt}
      width={168}
      height={44}
      priority
      className={`h-auto w-auto max-h-10 object-contain ${className}`.trim()}
    />
  );

  if (!href) return image;
  return (
    <Link href={href} className="inline-flex items-center">
      {image}
    </Link>
  );
}

import Image from 'next/image';
import Link from 'next/link';
import { BRAND_METADATA } from '@shyama/shared';
import { cx } from '@/utils/cx';

interface BrandLogoProps {
  src?: string;
  alt?: string;
  href?: string;
  surface?: 'auto' | 'light' | 'dark';
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

/**
 * Renders the official Shyama Nails & Jewels transparent logo without distortion,
 * preserving exact emblem & wordmark proportions across light, dark, and forest surfaces.
 */
export function BrandLogo({
  src = process.env.NEXT_PUBLIC_BRAND_LOGO_URL || BRAND_METADATA.defaultLogoPath,
  alt = BRAND_METADATA.businessName,
  href = '/',
  surface = 'auto',
  className,
  width = 148,
  height = 62,
  priority = false,
}: BrandLogoProps) {
  const isOfficialLocalLogo =
    !src ||
    src === BRAND_METADATA.defaultLogoPath ||
    src === BRAND_METADATA.defaultLightLogoPath ||
    src === '/brand/logo-placeholder.svg' ||
    src === '/brand/admin-logo-placeholder.svg';

  const imgClass = cx('h-10 w-auto object-contain select-none', className);

  let content: React.ReactNode;
  if (isOfficialLocalLogo) {
    if (surface === 'dark') {
      content = (
        <Image
          src={BRAND_METADATA.defaultLightLogoPath}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          className={imgClass}
        />
      );
    } else if (surface === 'light') {
      content = (
        <Image
          src={BRAND_METADATA.defaultLogoPath}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          className={imgClass}
        />
      );
    } else {
      content = (
        <>
          <Image
            src={BRAND_METADATA.defaultLogoPath}
            alt={alt}
            width={width}
            height={height}
            priority={priority}
            className={cx(imgClass, 'theme-logo-light')}
          />
          <Image
            src={BRAND_METADATA.defaultLightLogoPath}
            alt={alt}
            width={width}
            height={height}
            priority={priority}
            className={cx(imgClass, 'theme-logo-dark')}
          />
        </>
      );
    }
  } else {
    content = (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        priority={priority}
        className={imgClass}
      />
    );
  }

  if (!href) return <span className="inline-flex items-center">{content}</span>;
  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
    >
      {content}
    </Link>
  );
}

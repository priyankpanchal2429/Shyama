import Link from 'next/link';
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
  size?: 'default' | 'hero';
  subtitle?: string;
}

/**
 * Renders the refined editorial Shyama wordmark ("Shyama" + "by Krishna Panchal").
 * Automatically pairs light/dark or Forest Green header contrast without image boxes.
 */
export function BrandLogo({
  href = '/',
  surface = 'auto',
  className,
  size = 'default',
  subtitle = 'by Krishna Panchal',
}: BrandLogoProps) {
  const onDarkSurface = surface === 'dark';

  const wordmark = (
    <span className={cx('inline-flex flex-col leading-none select-none', className)}>
      <span
        className={cx(
          'font-serif font-semibold leading-none tracking-[-0.015em]',
          size === 'hero' ? 'text-[32px] sm:text-[34px]' : 'text-[26px] sm:text-[28px]',
          onDarkSurface ? 'text-brand-forest-ink' : 'text-text-primary'
        )}
      >
        Shyama
      </span>
      <span
        className={cx(
          'mt-0.5',
          size === 'hero' ? 'text-xs font-medium' : 'text-caption-2-medium',
          onDarkSurface ? 'text-brand-gold-soft' : 'text-brand-gold-ink'
        )}
      >
        {subtitle}
      </span>
    </span>
  );

  if (!href) return wordmark;
  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
    >
      {wordmark}
    </Link>
  );
}

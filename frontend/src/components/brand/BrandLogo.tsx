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
  subtitle = 'by Krishna Panchal',
}: BrandLogoProps) {
  const onDarkSurface = surface === 'dark';

  const wordmark = (
    <span className={cx('inline-flex flex-col leading-none select-none', className)}>
      <span
        className={cx(
          'font-serif text-[26px] font-semibold leading-none tracking-[-0.015em] sm:text-[28px]',
          onDarkSurface ? 'text-white' : 'text-text-primary'
        )}
      >
        Shyama
      </span>
      <span
        className={cx(
          'mt-0.5 text-[10.5px] font-medium tracking-[0.06em]',
          onDarkSurface ? 'text-[#DFC78F]' : 'text-brand-gold-ink'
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

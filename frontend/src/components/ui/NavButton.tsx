'use client';

import { useRouter } from 'next/navigation';
import {
  RiAddLine,
  RiAlertLine,
  RiArrowRightLine,
  RiCalendarCheckLine,
  RiCalendarEventLine,
  RiSparklingLine,
} from '@remixicon/react';
import { Button, type ButtonProps } from '@/components/base/buttons/button';

const ICON_MAP = {
  add: RiAddLine,
  alert: RiAlertLine,
  'arrow-right': RiArrowRightLine,
  'calendar-check': RiCalendarCheckLine,
  'calendar-event': RiCalendarEventLine,
  sparkling: RiSparklingLine,
} as const;

export type NavIconName = keyof typeof ICON_MAP;

export interface NavButtonProps extends Omit<ButtonProps, 'onClick'> {
  href: string;
  leadingIconName?: NavIconName;
  trailingIconName?: NavIconName;
}

/**
 * Routes client-side with Next.js App Router while preserving BoardUI's exact
 * Button variants and RemixIcon slots across Server/Client boundaries.
 */
export function NavButton({
  href,
  type = 'button',
  leadingIcon,
  trailingIcon,
  leadingIconName,
  trailingIconName,
  ...props
}: NavButtonProps) {
  const router = useRouter();
  const resolvedLeading = leadingIcon ?? (leadingIconName ? ICON_MAP[leadingIconName] : undefined);
  const resolvedTrailing =
    trailingIcon ?? (trailingIconName ? ICON_MAP[trailingIconName] : undefined);

  return (
    <Button
      type={type}
      leadingIcon={resolvedLeading}
      trailingIcon={resolvedTrailing}
      onClick={() => router.push(href)}
      {...props}
    />
  );
}

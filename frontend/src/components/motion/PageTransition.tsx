'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';

const BOARDUI_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Calm ease-out page transition that animates opacity & subtle vertical settle
 * without leaving persistent CSS transform/filter layers that trap fixed overlays.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div key={pathname}>{children}</div>;
  }

  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: BOARDUI_EASE }}
    >
      {children}
    </motion.div>
  );
}

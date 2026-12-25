'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';

const BOARDUI_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * BoardUI-aligned page switch transition: soft opacity + slight scale + <=3px blur
 * condensation on route changes, automatically disabled under prefers-reduced-motion.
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
      initial={{ opacity: 0, y: 6, scale: 0.992, filter: 'blur(3px)' }}
      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.26, ease: BOARDUI_EASE }}
      className="transform-gpu will-change-[opacity,transform,filter]"
    >
      {children}
    </motion.div>
  );
}

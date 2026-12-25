'use client';

import { useEffect } from 'react';

interface ServiceWorkerRegistrarProps {
  swUrl: string;
  scope: string;
}

export function ServiceWorkerRegistrar({ swUrl, scope }: ServiceWorkerRegistrarProps) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register(swUrl, { scope });
        void registration.update();
      } catch {
        // Ignore registration errors when restricted by browser privacy settings
      }
    };

    void register();
  }, [swUrl, scope]);

  return null;
}

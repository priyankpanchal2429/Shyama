'use client';

import { useEffect } from 'react';

interface ServiceWorkerRegistrarProps {
  swUrl: string;
  scope: string;
  useRootScopeOnAdminSubdomain?: boolean;
}

export function ServiceWorkerRegistrar({
  swUrl,
  scope,
  useRootScopeOnAdminSubdomain = false,
}: ServiceWorkerRegistrarProps) {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    const isAdminSubdomain = window.location.hostname.toLowerCase().startsWith('admin.');
    const resolvedScope = useRootScopeOnAdminSubdomain && isAdminSubdomain ? '/' : scope;
    const resolvedSwUrl = useRootScopeOnAdminSubdomain && isAdminSubdomain ? '/sw.js' : swUrl;

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register(resolvedSwUrl, {
          scope: resolvedScope,
        });
        void registration.update();
      } catch {
        // Ignore registration errors when restricted by browser privacy settings
      }
    };

    void register();
  }, [swUrl, scope, useRootScopeOnAdminSubdomain]);

  return null;
}

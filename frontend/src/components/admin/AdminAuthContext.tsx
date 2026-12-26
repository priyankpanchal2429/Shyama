'use client';

import { createContext, useContext } from 'react';
import type { AdminDto, AdminPermission } from '@shyama/shared';

export interface AdminSessionContextValue {
  admin: AdminDto;
  hasPermission: (permission: AdminPermission) => boolean;
  logout: () => Promise<void>;
}

const AdminSessionContext = createContext<AdminSessionContextValue | null>(null);

export const AdminSessionProvider = AdminSessionContext.Provider;

export function useAdminSession(): AdminSessionContextValue {
  const ctx = useContext(AdminSessionContext);
  if (!ctx) {
    throw new Error('useAdminSession must be used inside an authenticated AdminShell route');
  }
  return ctx;
}

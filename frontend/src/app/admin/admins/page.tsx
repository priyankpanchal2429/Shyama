'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { RiAddLine, RiShieldCheckLine } from '@remixicon/react';
import { useAdminSession } from '@/components/admin/AdminAuthContext';
import { createAdminUser, fetchAdminUsers, updateAdminUser } from '@/lib/admin-api';
import {
  ADMIN_PERMISSIONS,
  ADMIN_ROLES,
  DEFAULT_ROLE_PERMISSIONS,
  type AdminDto,
  type AdminPermission,
  type AdminRole,
} from '@shyama/shared';
import { cx } from '@/utils/cx';

export default function AdminsModulePage() {
  const { admin: currentAdmin, hasPermission } = useAdminSession();
  const canManage = hasPermission('admins:manage');

  const [admins, setAdmins] = useState<AdminDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState('');
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<AdminRole>('Staff');
  const [permissions, setPermissions] = useState<AdminPermission[]>([
    ...DEFAULT_ROLE_PERMISSIONS.Staff,
  ]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminUsers({ limit: 50 });
    if (res.ok) setAdmins(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRoleChange = (nextRole: AdminRole) => {
    setRole(nextRole);
    setPermissions([...DEFAULT_ROLE_PERMISSIONS[nextRole]]);
  };

  const togglePermission = (perm: AdminPermission) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = await createAdminUser({
      fullName,
      userId: userId.trim().toLowerCase(),
      password,
      role,
      permissions,
    });
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    setFullName('');
    setUserId('');
    setPassword('');
    handleRoleChange('Staff');
    void load();
  };

  const handleToggleActive = async (target: AdminDto) => {
    setErrorMsg(null);
    const res = await updateAdminUser(target.id, { isActive: !target.isActive });
    if (!res.ok) {
      setErrorMsg(res.message);
      return;
    }
    void load();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-title-1-semibold text-text-primary">Admin Management</h1>
        <p className="text-caption-1-regular text-text-secondary">
          Configure Owner, Administrator, and Staff accounts with granular RBAC permissions.
        </p>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-caption-1-medium text-red-700 dark:text-red-300"
        >
          {errorMsg}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        {canManage ? (
          <form
            onSubmit={handleCreate}
            className="space-y-4 rounded-3xl border border-separator-border bg-background-primary-default p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="text-title-3-semibold text-text-primary">Add Admin Account</h2>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">User ID</label>
              <input
                type="text"
                required
                autoCapitalize="none"
                spellCheck={false}
                placeholder="e.g. salon_staff"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number, symbol"
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-caption-1-medium">Role</label>
              <select
                value={role}
                onChange={(e) => handleRoleChange(e.target.value as AdminRole)}
                className="h-10 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular"
              >
                {ADMIN_ROLES.filter((r) => currentAdmin.role === 'Owner' || r !== 'Owner').map(
                  (r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="space-y-2">
              <span className="block text-caption-1-medium">Permissions ({permissions.length})</span>
              <div className="max-h-44 overflow-y-auto rounded-2xl bg-background-secondary-default p-3 grid grid-cols-1 gap-1.5 text-caption-2-regular">
                {ADMIN_PERMISSIONS.map((perm) => (
                  <label key={perm} className="inline-flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={permissions.includes(perm)}
                      onChange={() => togglePermission(perm)}
                      className="size-3.5 accent-brand-forest"
                    />
                    <span>{perm}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-brand-forest text-caption-1-medium text-brand-forest-ink"
            >
              <RiAddLine className="size-4" aria-hidden="true" />
              <span>Create Admin</span>
            </button>
          </form>
        ) : null}

        <div className={canManage ? 'lg:col-span-7 space-y-3' : 'lg:col-span-12 space-y-3'}>
          {loading ? (
            <div className="h-44 motion-safe:animate-pulse rounded-3xl bg-background-secondary-default" />
          ) : (
            admins.map((item) => (
              <article
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-separator-border bg-background-primary-default p-4 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-background-secondary-default text-brand-gold-ink">
                    <RiShieldCheckLine className="size-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-body-medium font-semibold text-text-primary">
                        {item.fullName}
                      </h3>
                      <span className="rounded-full bg-background-secondary-default px-2.5 py-0.5 text-[11px] font-medium">
                        {item.role}
                      </span>
                    </div>
                    <p className="text-caption-1-regular text-text-secondary">
                      {item.userId} · {item.permissions.length} permissions
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={cx(
                      'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                      item.isActive
                        ? 'bg-brand-forest/15 text-brand-forest dark:bg-brand-gold/20 dark:text-brand-gold'
                        : 'bg-red-500/15 text-red-700 dark:text-red-300'
                    )}
                  >
                    {item.isActive ? 'Active' : 'Disabled'}
                  </span>
                  {canManage && item.id !== currentAdmin.id ? (
                    <button
                      type="button"
                      onClick={() => void handleToggleActive(item)}
                      className="h-8 cursor-pointer rounded-full border border-separator-border px-3 text-caption-2-medium text-text-primary hover:bg-background-secondary-default"
                    >
                      {item.isActive ? 'Disable' : 'Enable'}
                    </button>
                  ) : null}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useState, type FormEvent } from 'react';
import {
  RiEyeLine,
  RiEyeOffLine,
  RiLockPasswordLine,
  RiShieldCheckLine,
  RiUser3Line,
  RiUserAddLine,
} from '@remixicon/react';
import {
  loginCustomer,
  requestCustomerRegisterOtp,
  requestPasswordResetOtp,
  resetPasswordWithOtp,
  verifyCustomerRegisterOtp,
} from '@/lib/customer-api';
import type { UserDto } from '@shyama/shared';
import { cx } from '@/utils/cx';

type AuthMode = 'login' | 'register' | 'forgot';

interface CustomerAuthPanelProps {
  onAuthenticated: (user: UserDto) => void;
}

export function CustomerAuthPanel({ onAuthenticated }: CustomerAuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>('login');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Login fields (User ID or phone + password)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Registration fields (full name, optional User ID, phone, DOB DD-MM-YYYY, password -> OTP step)
  const [regName, setRegName] = useState('');
  const [regUserId, setRegUserId] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [regOtpSentPhone, setRegOtpSentPhone] = useState<string | null>(null);
  const [regOtpCode, setRegOtpCode] = useState('');
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // Forgot password fields
  const [forgotPhone, setForgotPhone] = useState('');
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [forgotOtpCode, setForgotOtpCode] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [showForgotPass, setShowForgotPass] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setErrorMsg(null);
    setInfoMsg(null);
    setDevOtpHint(null);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    const trimmed = loginIdentifier.trim();
    const res = await loginCustomer({
      userId: trimmed.toLowerCase(),
      phoneNumber: trimmed,
      password: loginPassword,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    onAuthenticated(res.data.user);
  };

  const handleRegisterRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    const trimmedUserId = regUserId.trim().toLowerCase();
    const res = await requestCustomerRegisterOtp({
      ...(trimmedUserId ? { userId: trimmedUserId } : {}),
      fullName: regName,
      phoneNumber: regPhone,
      dateOfBirth: regDob,
      password: regPassword,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    setRegOtpSentPhone(regPhone);
    setDevOtpHint(res.data.devOtp ?? null);
    setInfoMsg('Enter the 6-digit verification code sent to your phone.');
  };

  const handleVerifyRegistration = async (e: FormEvent) => {
    e.preventDefault();
    if (!regOtpSentPhone) return;
    setErrorMsg(null);
    setSubmitting(true);
    const res = await verifyCustomerRegisterOtp({
      phoneNumber: regOtpSentPhone,
      code: regOtpCode,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    onAuthenticated(res.data.user);
  };

  const handleForgotRequestOtp = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    const res = await requestPasswordResetOtp(forgotPhone);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    setForgotOtpSent(true);
    setDevOtpHint(res.data.devOtp ?? null);
    setInfoMsg('Enter the 6-digit verification code and your new password.');
  };

  const handleForgotReset = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await resetPasswordWithOtp({
      phoneNumber: forgotPhone,
      code: forgotOtpCode,
      newPassword: forgotNewPassword,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.details?.[0]?.message ?? res.message);
      return;
    }
    setForgotOtpSent(false);
    setForgotOtpCode('');
    setForgotNewPassword('');
    setMode('login');
    setLoginIdentifier(forgotPhone);
    setDevOtpHint(null);
    setInfoMsg('Password updated cleanly. You can sign in now.');
  };

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-separator-border bg-background-primary-default p-6 shadow-sm sm:p-8">
      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1 rounded-full border border-separator-border bg-background-secondary-default p-1">
        {(
          [
            { id: 'login', label: 'Sign In' },
            { id: 'register', label: 'Register' },
            { id: 'forgot', label: 'Recover' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchMode(tab.id)}
            className={cx(
              'h-9 cursor-pointer rounded-full text-caption-1-medium transition-colors duration-150',
              mode === tab.id
                ? 'bg-brand-forest text-brand-forest-ink shadow-2xs'
                : 'text-text-secondary hover:text-text-primary'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-border-error-default/35 bg-background-tertiary-error/25 px-4 py-3 text-caption-1-medium text-text-error-primary"
        >
          {errorMsg}
        </div>
      ) : null}

      {infoMsg ? (
        <div className="mt-4 rounded-2xl border border-brand-gold/40 bg-background-secondary-default px-4 py-3 text-caption-1-regular text-text-primary">
          <p>{infoMsg}</p>
          {devOtpHint ? (
            <p className="mt-1 font-semibold text-brand-gold-ink tabular-nums">
              Dev OTP: {devOtpHint}
            </p>
          ) : null}
        </div>
      ) : null}

      {/* 1. Login Form */}
      {mode === 'login' ? (
        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-phone" className="block text-caption-1-medium text-text-primary">
              User ID or Phone Number
            </label>
            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 focus-within:border-brand-forest focus-within:ring-2 focus-within:ring-border-focus-ring/25">
              <RiUser3Line className="size-4 shrink-0 text-text-tertiary" aria-hidden="true" />
              <input
                id="login-phone"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                required
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="e.g. aarohi or +91 98765 43210"
                className="w-full bg-transparent text-body-regular text-text-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-caption-1-medium text-text-primary"
            >
              Password
            </label>
            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 focus-within:border-brand-forest focus-within:ring-2 focus-within:ring-border-focus-ring/25">
              <RiLockPasswordLine className="size-4 shrink-0 text-text-tertiary" aria-hidden="true" />
              <input
                id="login-password"
                type={showLoginPass ? 'text' : 'password'}
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-transparent text-body-regular text-text-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowLoginPass((v) => !v)}
                aria-label={showLoginPass ? 'Hide password' : 'Show password'}
                className="cursor-pointer text-text-tertiary hover:text-text-primary"
              >
                {showLoginPass ? <RiEyeOffLine className="size-4" /> : <RiEyeLine className="size-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-caption-1-medium">
            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className="cursor-pointer text-text-secondary hover:text-text-primary"
            >
              Forgot password?
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="cursor-pointer text-brand-gold-ink hover:underline"
            >
              Create new account
            </button>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-brand-forest text-body-medium text-brand-forest-ink transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      ) : null}

      {/* 2. Registration Form (Exact 4 fields + Phone OTP step) */}
      {mode === 'register' && !regOtpSentPhone ? (
        <form onSubmit={handleRegisterRequestOtp} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reg-name" className="block text-caption-1-medium text-text-primary">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Aarohi Mehta"
              className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-userid" className="block text-caption-1-medium text-text-primary">
              User ID (for quick sign-in)
            </label>
            <input
              id="reg-userid"
              type="text"
              autoCapitalize="none"
              spellCheck={false}
              value={regUserId}
              onChange={(e) => setRegUserId(e.target.value)}
              placeholder="e.g. aarohi_mehta"
              className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-phone" className="block text-caption-1-medium text-text-primary">
              Phone Number (+91 India default)
            </label>
            <input
              id="reg-phone"
              type="tel"
              required
              value={regPhone}
              onChange={(e) => setRegPhone(e.target.value)}
              placeholder="9876543210"
              className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-dob" className="block text-caption-1-medium text-text-primary">
              Date of Birth (DD-MM-YYYY)
            </label>
            <input
              id="reg-dob"
              type="text"
              required
              value={regDob}
              onChange={(e) => setRegDob(e.target.value)}
              placeholder="14-08-1998"
              className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary tabular-nums focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-password" className="block text-caption-1-medium text-text-primary">
              Create Password
            </label>
            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 focus-within:border-brand-forest focus-within:ring-2 focus-within:ring-border-focus-ring/25">
              <input
                id="reg-password"
                type={showRegPass ? 'text' : 'password'}
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number, symbol"
                className="w-full bg-transparent text-body-regular text-text-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowRegPass((v) => !v)}
                aria-label={showRegPass ? 'Hide password' : 'Show password'}
                className="cursor-pointer text-text-tertiary hover:text-text-primary"
              >
                {showRegPass ? <RiEyeOffLine className="size-4" /> : <RiEyeLine className="size-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-forest text-body-medium text-brand-forest-ink transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            <RiUserAddLine className="size-4" aria-hidden="true" />
            <span>{submitting ? 'Sending OTP...' : 'Send Verification OTP'}</span>
          </button>
        </form>
      ) : null}

      {mode === 'register' && regOtpSentPhone ? (
        <form onSubmit={handleVerifyRegistration} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="reg-otp" className="block text-caption-1-medium text-text-primary">
              6-Digit OTP for {regOtpSentPhone}
            </label>
            <input
              id="reg-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={regOtpCode}
              onChange={(e) => setRegOtpCode(e.target.value)}
              placeholder="123456"
              className="h-12 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-4 text-center text-title-3-semibold tracking-[0.35em] text-text-primary tabular-nums focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-forest text-body-medium text-brand-forest-ink transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            <RiShieldCheckLine className="size-4" aria-hidden="true" />
            <span>{submitting ? 'Verifying...' : 'Verify & Create Account'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRegOtpSentPhone(null);
              setRegOtpCode('');
              setDevOtpHint(null);
            }}
            className="w-full cursor-pointer text-center text-caption-1-medium text-text-secondary hover:text-text-primary"
          >
            Edit registration details
          </button>
        </form>
      ) : null}

      {/* 3. Forgot Password OTP Recovery */}
      {mode === 'forgot' && !forgotOtpSent ? (
        <form onSubmit={handleForgotRequestOtp} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="forgot-phone" className="block text-caption-1-medium text-text-primary">
              Registered Phone Number
            </label>
            <input
              id="forgot-phone"
              type="tel"
              required
              value={forgotPhone}
              onChange={(e) => setForgotPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="h-11 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 text-body-regular text-text-primary focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-brand-forest text-body-medium text-brand-forest-ink transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'Sending OTP...' : 'Send Recovery OTP'}
          </button>
        </form>
      ) : null}

      {mode === 'forgot' && forgotOtpSent ? (
        <form onSubmit={handleForgotReset} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="forgot-otp" className="block text-caption-1-medium text-text-primary">
              6-Digit Recovery OTP
            </label>
            <input
              id="forgot-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={forgotOtpCode}
              onChange={(e) => setForgotOtpCode(e.target.value)}
              placeholder="123456"
              className="h-12 w-full rounded-2xl border border-separator-border bg-background-secondary-default px-4 text-center text-title-3-semibold tracking-[0.35em] text-text-primary tabular-nums focus:border-brand-forest focus:outline-none focus:ring-2 focus:ring-border-focus-ring/25"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="forgot-new-pw" className="block text-caption-1-medium text-text-primary">
              New Password
            </label>
            <div className="flex h-11 items-center gap-2.5 rounded-2xl border border-separator-border bg-background-secondary-default px-3.5 focus-within:border-brand-forest focus-within:ring-2 focus-within:ring-border-focus-ring/25">
              <input
                id="forgot-new-pw"
                type={showForgotPass ? 'text' : 'password'}
                required
                value={forgotNewPassword}
                onChange={(e) => setForgotNewPassword(e.target.value)}
                placeholder="Min 8 chars with upper, lower, number, symbol"
                className="w-full bg-transparent text-body-regular text-text-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowForgotPass((v) => !v)}
                aria-label={showForgotPass ? 'Hide password' : 'Show password'}
                className="cursor-pointer text-text-tertiary hover:text-text-primary"
              >
                {showForgotPass ? <RiEyeOffLine className="size-4" /> : <RiEyeLine className="size-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-brand-forest text-body-medium text-brand-forest-ink transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
      ) : null}
    </div>
  );
}

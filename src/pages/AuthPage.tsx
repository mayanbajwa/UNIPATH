import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  KeyRound,
  MailCheck,
  RefreshCw,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import { AuthApiError, useUniPath } from '../context/UniPathContext';
import { UniPathLogo } from '../components/SharedUI';

export function AuthPage() {
  const {
    navigate,
    user,
    pendingAuth,
    loginAccount,
    registerAccount,
    verifyAccountOtp,
    resendAccountOtp,
    cancelPendingVerification,
    signInDemo,
  } = useUniPath();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [emailServiceConfigured, setEmailServiceConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.emailConfigured === 'boolean') {
          setEmailServiceConfigured(data.emailConfigured);
        }
      })
      .catch(() => {
        setEmailServiceConfigured(null);
      });
  }, []);

  useEffect(() => {
    if (!pendingAuth?.resendAvailableAt) {
      setCooldownSeconds(0);
      return;
    }
    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((pendingAuth.resendAvailableAt! - Date.now()) / 1000));
      setCooldownSeconds(remaining);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 500);
    return () => clearInterval(interval);
  }, [pendingAuth?.resendAvailableAt]);

  const isUnverifiedGate = Boolean((user && !user.verified) || pendingAuth);
  const activePendingEmail = pendingAuth?.email ?? (user && !user.verified ? user.email : '');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoBanner(null);

    if (mode === 'register' && fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    const emailTrimmed = email.trim().toLowerCase();
    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (mode === 'login' && password.length === 0) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'register') {
        await registerAccount(fullName.trim(), emailTrimmed, password);
        setOtpCode('');
        setInfoBanner(
          `A 6-digit verification code has been emailed to ${emailTrimmed}. Enter it below within 10 minutes to unlock your dashboard.`
        );
      } else {
        await loginAccount(emailTrimmed, password);
      }
    } catch (err) {
      if (err instanceof AuthApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach the verification server. Ensure the UniPath backend is running.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoBanner(null);

    const cleanedCode = otpCode.replace(/\D/g, '').slice(0, 6);
    if (cleanedCode.length !== 6) {
      setError('Please enter the full 6-digit numeric verification code sent to your inbox.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyAccountOtp(activePendingEmail, cleanedCode);
    } catch (err) {
      if (err instanceof AuthApiError) {
        setError(err.message);
      } else {
        setError('Verification failed. Please check your connection and try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldownSeconds > 0 || submitting || !activePendingEmail) return;
    setError(null);
    setInfoBanner(null);
    setSubmitting(true);
    try {
      await resendAccountOtp(activePendingEmail);
      setOtpCode('');
      setInfoBanner(`A fresh 6-digit verification code was sent to ${activePendingEmail}.`);
    } catch (err) {
      if (err instanceof AuthApiError) {
        setError(err.message);
      } else {
        setError('Could not resend verification code.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <UniPathLogo />
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {isUnverifiedGate ? (
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono text-violet-800 bg-violet-50 border border-violet-200 rounded-lg px-3 py-1.5 mb-4">
                <MailCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Verification Required · Account Unverified</span>
              </div>

              <h1 className="font-display text-2xl font-bold text-slate-900">
                Verify your email address
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                We sent a 6-digit One-Time Password (OTP) to{' '}
                <strong className="text-slate-900">{activePendingEmail}</strong>. Unverified accounts cannot open protected dashboards or save preferences until verified.
              </p>

              <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
                <p className="flex items-center gap-1.5 font-medium text-slate-800">
                  <Clock className="w-3.5 h-3.5 text-blue-900" aria-hidden="true" />
                  <span>Code expires in 10 minutes · Max 5 incorrect attempts</span>
                </p>
                {pendingAuth?.expiresAt && (
                  <p className="font-mono text-[11px] text-slate-500">
                    Expires at {new Date(pendingAuth.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                )}
              </div>

              {infoBanner && (
                <div
                  role="status"
                  className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900"
                >
                  {infoBanner}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleOtpSubmit} className="mt-5 space-y-4" noValidate>
                <div>
                  <label htmlFor="otp-code" className="block text-sm font-medium text-slate-700 mb-1">
                    6-Digit Verification Code
                  </label>
                  <div className="relative">
                    <KeyRound
                      className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="otp-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="123456"
                      className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 font-mono text-lg tracking-[0.35em] text-slate-900 focus:outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-900 hover:bg-blue-950 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {submitting ? 'Verifying Code...' : 'Verify & Unlock Dashboard'}
                </button>
              </form>

              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={cooldownSeconds > 0 || submitting}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:underline disabled:text-slate-400 disabled:no-underline"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {cooldownSeconds > 0
                      ? `Resend Code in ${cooldownSeconds}s`
                      : 'Resend Code'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    cancelPendingVerification();
                    setError(null);
                    setInfoBanner(null);
                    setOtpCode('');
                  }}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900"
                >
                  Use another email
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex gap-1 p-1 bg-slate-100 rounded-lg mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setInfoBanner(null);
                  }}
                  className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors ${
                    mode === 'login'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Student Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                    setInfoBanner(null);
                  }}
                  className={`flex-1 py-2 text-sm font-semibold rounded-md transition-colors ${
                    mode === 'register'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Register
                </button>
              </div>

              <h1 className="font-display text-2xl font-bold text-slate-900">
                {mode === 'login' ? 'Sign in to your UniPath account' : 'Create a verified student account'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                {mode === 'login'
                  ? 'Access your saved universities, tracker checklists, and Fit Engine weights.'
                  : 'We verify email domain MX records, block disposable addresses, and send a 6-digit OTP to confirm your inbox.'}
              </p>

              {emailServiceConfigured === false ? (
                <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" aria-hidden="true" />
                  <span>
                    Email OTP dispatch requires <code className="font-mono bg-amber-100 px-1 rounded">SMTP_*</code> or{' '}
                    <code className="font-mono bg-amber-100 px-1 rounded">RESEND_API_KEY</code> in <code className="font-mono bg-amber-100 px-1 rounded">.env</code>. For offline preview without email credentials, use <strong>Offline Demo Mode</strong> below.
                  </span>
                </div>
              ) : (
                <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200 flex items-start gap-2.5 text-xs text-blue-950">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-blue-800" aria-hidden="true" />
                  <span>
                    <strong>Verified Email Protection:</strong> Disposable domains and non-existent mail servers (MX) are automatically rejected.
                  </span>
                </div>
              )}

              {infoBanner && (
                <div
                  role="status"
                  className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900"
                >
                  {infoBanner}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4" noValidate>
                {mode === 'register' && (
                  <div>
                    <label htmlFor="auth-name" className="block text-sm font-medium text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ayesha Khan"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="auth-email" className="block text-sm font-medium text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@gmail.com or name@university.edu.pk"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15"
                  />
                </div>

                <div>
                  <label htmlFor="auth-password" className="block text-sm font-medium text-slate-700 mb-1">
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-blue-800 focus:ring-2 focus:ring-blue-800/15"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 px-4 rounded-lg bg-blue-900 hover:bg-blue-950 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                >
                  {submitting
                    ? mode === 'register'
                      ? 'Validating Domain & Sending OTP...'
                      : 'Signing In...'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Send Verification OTP'}
                </button>
              </form>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-200">
            <button
              type="button"
              onClick={signInDemo}
              className="w-full py-2.5 px-4 rounded-lg border border-violet-300 bg-violet-50 hover:bg-violet-100 text-violet-900 text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Continue with Offline Demo Mode</span>
            </button>
            <p className="mt-3 text-xs text-slate-500 flex items-center justify-center gap-1.5">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              <span>OTPs & passwords are salted & hashed; never stored in plaintext.</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

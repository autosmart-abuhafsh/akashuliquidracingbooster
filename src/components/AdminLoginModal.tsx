import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import {
  getLockoutRemainingSeconds,
  LOCKOUT_DURATION_MS,
  MAX_FAILED_ATTEMPTS,
  verifyAdminCredentials,
  verifyMfaPassword,
  verifySecurityPin,
} from '../utils/auth';

type LoginStep = 'credentials' | 'mfa' | 'pin';

export function AdminLoginModal() {
  const {
    adminLoginOpen,
    closeAdminLogin,
    credHashes,
    setAdminAuthenticated,
    openAdminDashboard,
    lang,
  } = useAppContext();

  const [step, setStep] = useState<LoginStep>('credentials');
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [mfaPassword, setMfaPassword] = useState('');
  const [showMfa, setShowMfa] = useState(false);

  const [pinDigits, setPinDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [showPin, setShowPin] = useState(false);
  const pinInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [lockSeconds, setLockSeconds] = useState(0);

  const isEn = lang === 'en';

  useEffect(() => {
    if (adminLoginOpen) {
      setStep('credentials');
      setAdminId('');
      setPassword('');
      setMfaPassword('');
      setPinDigits(['', '', '', '', '', '']);
      setError('');
      setShowPassword(false);
      setShowMfa(false);
      setShowPin(false);
    }
  }, [adminLoginOpen]);

  useEffect(() => {
    if (!lockedUntil) {
      setLockSeconds(0);
      return;
    }
    const tick = () => {
      const remaining = getLockoutRemainingSeconds(lockedUntil, Date.now());
      setLockSeconds(remaining);
      if (remaining === 0) {
        setLockedUntil(null);
        setFailedAttempts(0);
        setError('');
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [lockedUntil]);

  useEffect(() => {
    if (!adminLoginOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAdminLogin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminLoginOpen, closeAdminLogin]);

  if (!adminLoginOpen) return null;

  const registerFailure = (msg: string) => {
    const nextAttempts = failedAttempts + 1;
    setFailedAttempts(nextAttempts);
    if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
      setLockedUntil(Date.now() + LOCKOUT_DURATION_MS);
      setError(
        isEn
          ? 'Too many failed attempts. Please wait 30 seconds before trying again.'
          : 'Terlalu banyak percobaan gagal. Silakan tunggu 30 detik sebelum mencoba lagi.',
      );
    } else {
      setError(
        `${msg} (${nextAttempts}/${MAX_FAILED_ATTEMPTS})`,
      );
    }
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setError('');

    if (!adminId.trim() || !password) {
      setError(
        isEn
          ? 'Please enter both Admin ID and Password.'
          : 'Mohon masukkan ID Admin dan Password.',
      );
      return;
    }

    setVerifying(true);
    try {
      const ok = await verifyAdminCredentials(adminId, password, credHashes);
      if (ok) {
        setFailedAttempts(0);
        setStep('mfa');
      } else {
        registerFailure(
          isEn ? 'Invalid Admin ID or Password.' : 'ID Admin atau Password salah.',
        );
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setError('');

    if (!mfaPassword.trim()) {
      setError(
        isEn
          ? 'Please enter the MFA Security Password.'
          : 'Mohon masukkan MFA Security Password.',
      );
      return;
    }

    setVerifying(true);
    try {
      const ok = await verifyMfaPassword(mfaPassword, credHashes);
      if (ok) {
        setFailedAttempts(0);
        setStep('pin');
        window.setTimeout(() => pinInputRefs.current[0]?.focus(), 50);
      } else {
        registerFailure(
          isEn
            ? 'Invalid MFA Security Password.'
            : 'MFA Security Password salah.',
        );
      }
    } finally {
      setVerifying(false);
    }
  };

  const handlePinChange = (index: number, value: string) => {
    const digitsOnly = value.replace(/\D/g, '');
    if (digitsOnly.length > 1) {
      const next = [...pinDigits];
      for (let i = 0; i < 6 && i < digitsOnly.length; i++) {
        next[i] = digitsOnly[i];
      }
      setPinDigits(next);
      const focusIdx = Math.min(5, digitsOnly.length);
      pinInputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...pinDigits];
    next[index] = digitsOnly;
    setPinDigits(next);
    if (digitsOnly && index < 5) {
      pinInputRefs.current[index + 1]?.focus();
    }
  };

  const handlePinKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      pinInputRefs.current[index - 1]?.focus();
    }
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockSeconds > 0) return;
    setError('');

    const fullPin = pinDigits.join('');
    if (fullPin.length !== 6) {
      setError(
        isEn
          ? 'Please enter all 6 digits of your Security PIN.'
          : 'Mohon masukkan 6 digit Kode PIN Keamanan.',
      );
      return;
    }

    setVerifying(true);
    try {
      const ok = await verifySecurityPin(fullPin, credHashes);
      if (ok) {
        setFailedAttempts(0);
        setAdminAuthenticated(true);
        closeAdminLogin();
        openAdminDashboard();
      } else {
        setPinDigits(['', '', '', '', '', '']);
        pinInputRefs.current[0]?.focus();
        registerFailure(
          isEn ? 'Invalid 6-digit Security PIN.' : 'Kode PIN Keamanan salah.',
        );
      }
    } finally {
      setVerifying(false);
    }
  };

  const stepIndex = step === 'credentials' ? 1 : step === 'mfa' ? 2 : 3;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1D3D]/70 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeAdminLogin();
      }}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F1E3A]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#102A56] text-white dark:bg-[#D9272E]">
              {step === 'credentials' && <Lock className="h-4 w-4" />}
              {step === 'mfa' && <ShieldCheck className="h-4 w-4" />}
              {step === 'pin' && <KeyRound className="h-4 w-4" />}
            </div>
            <div>
              <h2
                id="admin-login-title"
                className="font-display text-base font-extrabold text-[#102A56] dark:text-white"
              >
                {isEn ? 'Admin Security Login' : 'Login Keamanan Admin'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEn ? `Step ${stepIndex} of 3` : `Langkah ${stepIndex} dari 3`}
                {' · '}
                {step === 'credentials' && (isEn ? 'Account Verification' : 'Verifikasi Akun')}
                {step === 'mfa' && 'MFA Security'}
                {step === 'pin' && (isEn ? 'Security PIN' : 'Kode PIN')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAdminLogin}
            aria-label={isEn ? 'Close admin login' : 'Tutup login admin'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#102A56] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1.5 dark:bg-slate-900/60">
          {[
            { num: 1, label: 'ID & Pass' },
            { num: 2, label: 'MFA' },
            { num: 3, label: 'PIN 6 Digit' },
          ].map((s) => (
            <div
              key={s.num}
              className={`rounded-md py-1.5 text-center text-xs font-bold transition-colors ${
                stepIndex === s.num
                  ? 'bg-white text-[#102A56] shadow-xs dark:bg-[#1769AA] dark:text-white'
                  : stepIndex > s.num
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {s.num}. {s.label}
            </div>
          ))}
        </div>

        <div className="p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-800/60 dark:bg-red-950/50 dark:text-red-200"
            >
              {error}
            </div>
          )}

          {lockSeconds > 0 && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800 tabular-nums dark:border-amber-800/60 dark:bg-amber-950/50 dark:text-amber-200">
              {isEn
                ? `Account locked. Try again in ${lockSeconds}s.`
                : `Login dikunci sementara. Coba lagi dalam ${lockSeconds} detik.`}
            </div>
          )}

          {step === 'credentials' && (
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-login-id"
                  className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                >
                  ID Login Admin
                </label>
                <input
                  id="admin-login-id"
                  type="text"
                  autoComplete="username"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  disabled={lockSeconds > 0}
                  placeholder="adminabuayyub"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-login-password"
                  className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={lockSeconds > 0}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-[#102A56] focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-slate-500 hover:text-[#102A56] dark:text-slate-400 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={verifying || lockSeconds > 0}
                className="w-full rounded-lg bg-[#102A56] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1769AA] disabled:opacity-50 dark:bg-[#D9272E] dark:hover:bg-[#B61C22]"
              >
                {verifying
                  ? isEn
                    ? 'Verifying...'
                    : 'Memverifikasi...'
                  : isEn
                    ? 'Continue to MFA Verification'
                    : 'Lanjut ke Verifikasi MFA'}
              </button>
            </form>
          )}

          {step === 'mfa' && (
            <form onSubmit={handleMfaSubmit} className="space-y-4">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {isEn
                  ? 'Account verified. Enter your MFA Security Password to continue.'
                  : 'Akun terverifikasi. Masukkan MFA Security Password untuk melanjutkan ke langkah PIN.'}
              </p>

              <div>
                <label
                  htmlFor="admin-mfa-password"
                  className="block text-sm font-semibold text-[#102A56] dark:text-slate-200"
                >
                  MFA Security Password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="admin-mfa-password"
                    type={showMfa ? 'text' : 'password'}
                    autoFocus
                    value={mfaPassword}
                    onChange={(e) => setMfaPassword(e.target.value)}
                    disabled={lockSeconds > 0}
                    placeholder="••••••"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-11 text-sm text-[#102A56] tabular-nums focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/20 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMfa((prev) => !prev)}
                    aria-label={showMfa ? 'Sembunyikan MFA password' : 'Tampilkan MFA password'}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-slate-500 hover:text-[#102A56] dark:text-slate-400 dark:hover:text-white"
                  >
                    {showMfa ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setStep('credentials');
                    setError('');
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 px-3.5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{isEn ? 'Back' : 'Kembali'}</span>
                </button>
                <button
                  type="submit"
                  disabled={verifying || lockSeconds > 0}
                  className="flex-1 rounded-lg bg-[#102A56] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1769AA] disabled:opacity-50 dark:bg-[#D9272E] dark:hover:bg-[#B61C22]"
                >
                  {verifying
                    ? isEn
                      ? 'Checking...'
                      : 'Memeriksa...'
                    : isEn
                      ? 'Continue to PIN'
                      : 'Lanjut ke Kode PIN'}
                </button>
              </div>
            </form>
          )}

          {step === 'pin' && (
            <form onSubmit={handlePinSubmit} className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {isEn
                    ? 'Enter your 6-digit Security PIN to open the Admin Dashboard.'
                    : 'Masukkan 6 digit Kode PIN Keamanan untuk membuka Dashboard Admin.'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowPin((prev) => !prev)}
                  className="shrink-0 text-xs font-semibold text-[#1769AA] hover:underline dark:text-sky-400"
                >
                  {showPin ? (isEn ? 'Hide' : 'Sembunyikan') : isEn ? 'Show' : 'Lihat'}
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2" role="group" aria-label="6-digit Security PIN">
                {pinDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      pinInputRefs.current[idx] = el;
                    }}
                    type={showPin ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={6}
                    value={digit}
                    disabled={lockSeconds > 0}
                    onChange={(e) => handlePinChange(idx, e.target.value)}
                    onKeyDown={(e) => handlePinKeyDown(idx, e)}
                    aria-label={`PIN digit ${idx + 1}`}
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white text-center font-display text-lg font-extrabold text-[#102A56] tabular-nums focus:border-[#1769AA] focus:outline-none focus:ring-2 focus:ring-[#1769AA]/25 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                ))}
              </div>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setStep('mfa');
                    setError('');
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 px-3.5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>{isEn ? 'Back' : 'Kembali'}</span>
                </button>
                <button
                  type="submit"
                  disabled={verifying || lockSeconds > 0}
                  className="flex-1 rounded-lg bg-[#D9272E] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#B61C22] disabled:opacity-50"
                >
                  {verifying
                    ? isEn
                      ? 'Opening...'
                      : 'Membuka...'
                    : isEn
                      ? 'Unlock Dashboard'
                      : 'Masuk Dashboard Admin'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

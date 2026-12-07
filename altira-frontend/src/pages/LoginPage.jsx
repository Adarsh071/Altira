import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronRight, Eye, EyeOff, KeyRound, Lock, MailCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { label: 'One lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { label: 'One digit (0-9)', test: (p) => /\d/.test(p) },
  { label: 'One special character (!@#$...)', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

const NAME_RE = /^[A-Za-z\s]+$/;
const PHONE_RE = /^\d{10}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function LoginPage() {
  const {
    user,
    isAuthenticated,
    loading,
    sendOtp,
    login,
    register,
    sendForgotPasswordOtp,
    verifyForgotPasswordOtp,
    resetPassword,
  } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const redirectTo = searchParams.get('redirect') || '/';

  // 'login' | 'register' | 'forgot'
  const [mode, setMode] = useState('login');

  // Sign-Up fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign-Up OTP state
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [otpInfo, setOtpInfo] = useState('');

  // Forgot Password state
  const [fpEmail, setFpEmail] = useState('');
  const [fpOtp, setFpOtp] = useState('');
  const [fpOtpSent, setFpOtpSent] = useState(false);
  const [fpOtpVerified, setFpOtpVerified] = useState(false);
  const [fpNewPassword, setFpNewPassword] = useState('');
  const [fpConfirmPassword, setFpConfirmPassword] = useState('');
  const [fpInfo, setFpInfo] = useState('');

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  if (!loading && isAuthenticated) {
    return <Navigate to={user?.role === 'ADMIN' && redirectTo === '/' ? '/admin' : redirectTo} replace />;
  }

  const allPasswordRulesMet = (pw) => PASSWORD_RULES.every((r) => r.test(pw));

  const handleSendSignupOtp = async () => {
    setError('');
    setOtpInfo('');
    const trimmed = email.trim();
    if (!EMAIL_RE.test(trimmed)) {
      setFieldErrors((p) => ({ ...p, email: 'Please enter a valid email address.' }));
      setError('Please enter a valid email address first.');
      return;
    }
    setOtpSending(true);
    try {
      const res = await sendOtp(trimmed);
      setOtpSent(true);
      setCooldown(30);
      setOtpInfo(
        res?.devOtp
          ? `OTP generated for ${trimmed} (SMTP not configured — Dev OTP: ${res.devOtp})`
          : `OTP sent to ${trimmed}. Please check your email inbox.`
      );
    } catch (err) {
      setError(err.message || 'Could not send OTP.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (mode === 'register') {
      const errs = {};
      if (!firstName.trim() || !NAME_RE.test(firstName.trim()) || firstName.trim().length < 2) {
        errs.firstName = 'First name must be at least 2 alphabets (no numbers/symbols).';
      }
      if (!lastName.trim() || !NAME_RE.test(lastName.trim())) {
        errs.lastName = 'Last name must contain only alphabets and spaces.';
      }
      if (!PHONE_RE.test(phone.trim())) {
        errs.phone = 'Mobile number must be exactly 10 digits.';
      }
      if (!EMAIL_RE.test(email.trim())) {
        errs.email = 'Please enter a valid email address.';
      }
      if (!otpSent) {
        setFieldErrors(errs);
        setError(
          Object.keys(errs).length > 0
            ? 'Please fix the highlighted fields and click "Send OTP" to verify your email.'
            : 'Please click "Send OTP" next to your Email ID to verify your email first.'
        );
        return;
      }
      if (!/^\d{6}$/.test(otp.trim())) {
        errs.otp = 'Please enter the 6-digit OTP sent to your email.';
      }
      setFieldErrors(errs);
      if (Object.keys(errs).length > 0) {
        setError(errs.otp && Object.keys(errs).length === 1 ? errs.otp : 'Please fix the highlighted fields.');
        return;
      }
      if (!allPasswordRulesMet(password)) {
        setError('Please meet all password requirements.');
        return;
      }
    }

    setSubmitting(true);
    try {
      let loggedInUser = null;
      if (mode === 'login') {
        loggedInUser = await login(email.trim(), password);
      } else {
        loggedInUser = await register(
          firstName.trim(),
          lastName.trim(),
          phone.trim(),
          email.trim(),
          password,
          otp.trim()
        );
      }
      if (loggedInUser?.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------- Forgot Password Handlers ---------------- */
  const handleSendForgotOtp = async () => {
    setError('');
    setFpInfo('');
    const trimmed = fpEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Please enter your registered email address.');
      return;
    }
    setOtpSending(true);
    try {
      const res = await sendForgotPasswordOtp(trimmed);
      setFpOtpSent(true);
      setCooldown(30);
      setFpInfo(
        res?.devOtp
          ? `Reset OTP for ${trimmed} (SMTP not configured — Dev OTP: ${res.devOtp})`
          : `Reset OTP sent to ${trimmed}. Please check your inbox.`
      );
    } catch (err) {
      setError(err.message || 'Could not send reset OTP.');
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyForgotOtp = async () => {
    setError('');
    if (!/^\d{6}$/.test(fpOtp.trim())) {
      setError('Please enter the 6-digit OTP sent to your email.');
      return;
    }
    setSubmitting(true);
    try {
      await verifyForgotPasswordOtp(fpEmail.trim(), fpOtp.trim());
      setFpOtpVerified(true);
      setFpInfo('OTP verified! Enter your new password below.');
    } catch (err) {
      setError(err.message || 'Invalid or expired OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (!allPasswordRulesMet(fpNewPassword)) {
      setError('Please meet all password requirements.');
      return;
    }
    if (fpNewPassword !== fpConfirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await resetPassword(fpEmail.trim(), fpOtp.trim(), fpNewPassword);
      setMode('login');
      setEmail(fpEmail.trim());
      setPassword('');
      setFpOtp('');
      setFpOtpSent(false);
      setFpOtpVerified(false);
      setFpNewPassword('');
      setFpConfirmPassword('');
      setFpInfo('');
      setSuccessMsg(res?.message || 'Password updated! Please sign in with your new password.');
    } catch (err) {
      setError(err.message || 'Could not reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1280px] px-5 pb-20 pt-6 md:px-8">
      <nav className="flex items-center gap-1.5 text-[12px] text-neutral-600" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={12} />
        <span className="text-black">
          {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password'}
        </span>
      </nav>

      <div className="mx-auto mt-10 max-w-[480px] animate-fade-up rounded-md border border-neutral-200 p-7 md:p-8">
        <div className="flex items-center gap-2 text-[12px] uppercase tracking-wider text-neutral-500">
          {mode === 'forgot' ? <KeyRound size={14} /> : <Lock size={14} />}
          <span>Altira Account</span>
        </div>

        <h1 className="mt-2 font-serif text-[34px] leading-tight">
          {mode === 'login'
            ? 'Sign in to continue'
            : mode === 'register'
            ? 'Create your account'
            : 'Reset your password'}
        </h1>
        <p className="mt-1.5 text-[13px] text-neutral-600">
          {mode === 'forgot'
            ? 'Verify your registered email with an OTP and set a new password.'
            : redirectTo.includes('checkout')
            ? 'Sign in or register to enter your delivery address and complete checkout.'
            : 'Access your saved addresses, wishlist, and orders.'}
        </p>

        {mode !== 'forgot' && (
          <div className="mt-6 grid grid-cols-2 rounded-[4px] bg-mist p-1 text-[13px] font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setOtpInfo('');
              }}
              className={`rounded-[3px] py-2 transition-colors ${
                mode === 'login' ? 'bg-white text-black shadow-sm' : 'text-neutral-600 hover:text-black'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
              className={`rounded-[3px] py-2 transition-colors ${
                mode === 'register' ? 'bg-white text-black shadow-sm' : 'text-neutral-600 hover:text-black'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {successMsg && (
          <p role="status" className="mt-4 rounded-[4px] bg-green-50 px-3 py-2 text-[12px] text-green-800">
            {successMsg}
          </p>
        )}

        {/* ---------------- Forgot Password Flow ---------------- */}
        {mode === 'forgot' ? (
          <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
            <div>
              <label className="block text-[12px] font-medium text-neutral-700">Registered Email ID</label>
              <div className="mt-1.5 flex gap-2">
                <input
                  type="email"
                  required
                  value={fpEmail}
                  onChange={(e) => {
                    setFpEmail(e.target.value);
                    setFpOtpSent(false);
                    setFpOtpVerified(false);
                    setFpOtp('');
                    setFpInfo('');
                  }}
                  placeholder="you@example.com"
                  className="h-11 min-w-0 flex-1 rounded-[4px] border border-neutral-300 px-3.5 text-[14px] outline-none focus:border-black"
                />
                <button
                  type="button"
                  onClick={handleSendForgotOtp}
                  disabled={otpSending || cooldown > 0}
                  className="h-11 shrink-0 rounded-[4px] border border-black px-4 text-[12px] font-medium hover:bg-black hover:text-white disabled:opacity-50"
                >
                  {otpSending
                    ? 'Sending...'
                    : cooldown > 0
                    ? `Resend (${cooldown}s)`
                    : fpOtpSent
                    ? 'Resend OTP'
                    : 'Send OTP'}
                </button>
              </div>
              {fpInfo && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-neutral-700">
                  <MailCheck size={14} className="shrink-0" />
                  <span>{fpInfo}</span>
                </p>
              )}
            </div>

            {fpOtpSent && !fpOtpVerified && (
              <div>
                <label className="block text-[12px] font-medium text-neutral-700">Enter 6-digit OTP</label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={fpOtp}
                    onChange={(e) => setFpOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit OTP"
                    className="h-11 min-w-0 flex-1 rounded-[4px] border border-neutral-300 px-3.5 text-[14px] tracking-[0.25em] outline-none focus:border-black"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyForgotOtp}
                    disabled={submitting}
                    className="h-11 shrink-0 rounded-[4px] bg-black px-4 text-[12px] font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
                  >
                    Verify OTP
                  </button>
                </div>
              </div>
            )}

            {fpOtpVerified && (
              <>
                <div>
                  <label className="block text-[12px] font-medium text-neutral-700">New Password</label>
                  <div className="relative mt-1.5">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={fpNewPassword}
                      onChange={(e) => setFpNewPassword(e.target.value)}
                      placeholder="Create a strong new password"
                      className="h-11 w-full rounded-[4px] border border-neutral-300 pl-3.5 pr-10 text-[14px] outline-none focus:border-black"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                  <ul className="mt-2.5 space-y-1 rounded-[4px] bg-mist p-3 text-[12px]">
                    {PASSWORD_RULES.map((rule) => {
                      const ok = rule.test(fpNewPassword);
                      return (
                        <li
                          key={rule.label}
                          className={`flex items-center gap-2 ${ok ? 'text-green-700 font-medium' : 'text-neutral-600'}`}
                        >
                          {ok ? <Check size={13} /> : <X size={13} className="text-neutral-400" />}
                          <span>{rule.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-neutral-700">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={fpConfirmPassword}
                    onChange={(e) => setFpConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="mt-1.5 h-11 w-full rounded-[4px] border border-neutral-300 px-3.5 text-[14px] outline-none focus:border-black"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="h-12 w-full rounded-[4px] bg-black text-[14px] font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
                >
                  {submitting ? 'Updating Password...' : 'Set New Password'}
                </button>
              </>
            )}

            {error && (
              <p role="alert" className="rounded-[4px] bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="flex items-center gap-1.5 text-[13px] font-medium text-neutral-600 hover:text-black"
            >
              <ArrowLeft size={14} /> Back to Sign In
            </button>
          </form>
        ) : (
          /* ---------------- Sign In / Sign Up Form ---------------- */
          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="auth-first-name" className="block text-[12px] font-medium text-neutral-700">
                      First Name *
                    </label>
                    <input
                      id="auth-first-name"
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => {
                        const v = e.target.value;
                        setFirstName(v);
                        if (v && (!NAME_RE.test(v) || v.trim().length < 2)) {
                          setFieldErrors((p) => ({ ...p, firstName: 'At least 2 alphabets only.' }));
                        } else {
                          setFieldErrors((p) => ({ ...p, firstName: '' }));
                        }
                      }}
                      placeholder="First name"
                      className="mt-1.5 h-11 w-full rounded-[4px] border border-neutral-300 px-3.5 text-[14px] outline-none focus:border-black"
                    />
                    {fieldErrors.firstName && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.firstName}</p>}
                  </div>
                  <div>
                    <label htmlFor="auth-last-name" className="block text-[12px] font-medium text-neutral-700">
                      Last Name *
                    </label>
                    <input
                      id="auth-last-name"
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => {
                        const v = e.target.value;
                        setLastName(v);
                        if (v && !NAME_RE.test(v)) {
                          setFieldErrors((p) => ({ ...p, lastName: 'Alphabets and spaces only.' }));
                        } else {
                          setFieldErrors((p) => ({ ...p, lastName: '' }));
                        }
                      }}
                      placeholder="Last name"
                      className="mt-1.5 h-11 w-full rounded-[4px] border border-neutral-300 px-3.5 text-[14px] outline-none focus:border-black"
                    />
                    {fieldErrors.lastName && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.lastName}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="auth-phone" className="block text-[12px] font-medium text-neutral-700">
                    Mobile Number *
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setPhone(digits);
                      if (digits && !PHONE_RE.test(digits)) {
                        setFieldErrors((p) => ({ ...p, phone: 'Mobile number must be exactly 10 digits.' }));
                      } else {
                        setFieldErrors((p) => ({ ...p, phone: '' }));
                      }
                    }}
                    placeholder="10-digit mobile number"
                    className="mt-1.5 h-11 w-full rounded-[4px] border border-neutral-300 px-3.5 text-[14px] outline-none focus:border-black"
                  />
                  {fieldErrors.phone && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.phone}</p>}
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-[12px] font-medium text-neutral-700">
                Email ID *
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    const v = e.target.value;
                    setEmail(v);
                    if (mode === 'register' && v && !EMAIL_RE.test(v.trim())) {
                      setFieldErrors((p) => ({ ...p, email: 'Enter a valid email address.' }));
                    } else {
                      setFieldErrors((p) => ({ ...p, email: '' }));
                    }
                    if (otpSent) {
                      setOtpSent(false);
                      setOtp('');
                      setOtpInfo('');
                    }
                  }}
                  placeholder="you@example.com"
                  className="h-11 min-w-0 flex-1 rounded-[4px] border border-neutral-300 px-3.5 text-[14px] outline-none focus:border-black"
                />
                {mode === 'register' && (
                  <button
                    type="button"
                    onClick={handleSendSignupOtp}
                    disabled={otpSending || cooldown > 0}
                    className="h-11 shrink-0 rounded-[4px] border border-black px-4 text-[12px] font-medium transition-colors hover:bg-black hover:text-white disabled:opacity-50"
                  >
                    {otpSending
                      ? 'Sending...'
                      : cooldown > 0
                      ? `Resend (${cooldown}s)`
                      : otpSent
                      ? 'Resend OTP'
                      : 'Send OTP'}
                  </button>
                )}
              </div>
              {mode === 'register' && fieldErrors.email && (
                <p className="mt-1 text-[11px] text-red-600">{fieldErrors.email}</p>
              )}
              {mode === 'register' && otpInfo && (
                <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-neutral-700">
                  <MailCheck size={14} className="shrink-0" />
                  <span>{otpInfo}</span>
                </p>
              )}
            </div>

            {mode === 'register' && otpSent && (
              <div>
                <label htmlFor="auth-otp" className="block text-[12px] font-medium text-neutral-700">
                  Email Verification OTP *
                </label>
                <input
                  id="auth-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setFieldErrors((p) => ({ ...p, otp: '' }));
                  }}
                  placeholder="Enter 6-digit OTP"
                  className="mt-1.5 h-11 w-full rounded-[4px] border border-neutral-300 px-3.5 text-[14px] tracking-[0.25em] outline-none focus:border-black"
                />
                {fieldErrors.otp && <p className="mt-1 text-[11px] text-red-600">{fieldErrors.otp}</p>}
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="auth-password" className="block text-[12px] font-medium text-neutral-700">
                  Password *
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setFpEmail(email);
                      setError('');
                      setSuccessMsg('');
                    }}
                    className="text-[12px] font-medium text-neutral-600 underline underline-offset-2 hover:text-black"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'Create a strong password' : 'Enter your password'}
                  className="h-11 w-full rounded-[4px] border border-neutral-300 pl-3.5 pr-10 text-[14px] outline-none focus:border-black"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {mode === 'register' && (
                <ul className="mt-2.5 space-y-1 rounded-[4px] bg-mist p-3 text-[12px]">
                  {PASSWORD_RULES.map((rule) => {
                    const ok = rule.test(password);
                    return (
                      <li
                        key={rule.label}
                        className={`flex items-center gap-2 ${ok ? 'text-green-700 font-medium' : 'text-neutral-600'}`}
                      >
                        {ok ? <Check size={13} /> : <X size={13} className="text-neutral-400" />}
                        <span>{rule.label}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {error && (
              <p role="alert" className="rounded-[4px] bg-red-50 px-3 py-2 text-[12px] text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="h-12 w-full rounded-[4px] bg-black text-[14px] font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In & Continue'
                : 'Verify & Create Account'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  forgotAdminPassword,
  resetAdminPassword,
  signupInvitedAdmin,
  verifyAdminEmail,
} from '../../lib/api';
import { BrandLogo } from '../../components/common/BrandLogo';
import { SeoHead } from '../../components/common/SeoHead';

export function AdminLoginPage() {
  const { admin, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [mfaStep, setMfaStep] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (admin) return <Navigate to="/admin/dashboard" replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({
        email,
        password,
        rememberMe,
        mfaCode: mfaStep ? mfaCode : '',
      });
      if (res.mfaRequired) {
        setMfaStep(true);
        setSubmitting(false);
        return;
      }
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Admin Sign In — MatitanNova"
        description="Sign in to the MatitanNova Admin Control Panel."
        canonicalPath="/admin/login"
      />
      <div className="flex min-h-screen items-center justify-center bg-[#080D19] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#10182B] p-8 shadow-2xl">
          <div className="flex items-center justify-between">
            <BrandLogo />
            <span className="inline-flex items-center gap-1 rounded-full border border-[#32D5F5]/30 bg-[#32D5F5]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#32D5F5]">
              <Lock className="h-3 w-3" />
              Secure Auth
            </span>
          </div>

          <h1 className="mt-7 font-display text-2xl font-bold text-white">
            Admin Control Panel
          </h1>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Sign in with your verified MatitanNova administrator account.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Email Address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@matitannova.com"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 text-sm text-white focus:border-[#32D5F5] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 pr-11 text-sm text-white focus:border-[#32D5F5] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mfaStep && (
              <div className="rounded-2xl border border-[#32D5F5]/30 bg-[#17243A] p-4">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#32D5F5]">
                  <ShieldCheck className="h-4 w-4" />
                  Authenticator Code (6 digits)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="000000"
                  className="mt-2 w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-2.5 font-mono text-center text-base tracking-[0.35em] text-white"
                />
              </div>
            )}

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-[#94A3B8]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember Me
              </label>
              <Link to="/admin/forgot-password" className="text-[#32D5F5] hover:underline">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2677FF] via-[#32D5F5] to-[#8257FF] py-3.5 text-sm font-semibold text-white shadow-glow hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-5 text-center text-xs">
            <Link to="/admin/signup" className="text-[#94A3B8] hover:text-[#32D5F5]">
              Have an invitation token? Activate Account →
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-1.5 text-[#94A3B8] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Main Website
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export function AdminSignupPage() {
  const [params] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: params.get('email') || '',
    password: '',
    confirmPassword: '',
    invitationToken: params.get('token') || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const res = await signupInvitedAdmin(form);
      setSuccess(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080D19] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#10182B] p-8 shadow-2xl">
        <BrandLogo />
        <h1 className="mt-6 font-display text-2xl font-bold text-white">
          Invited Admin Registration
        </h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Public self-registration is disabled. A valid Super Admin invitation token is required.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5 text-sm">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              {success}
            </div>
          )}

          <input
            type="text"
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 text-white"
          />
          <input
            type="email"
            required
            placeholder="Professional Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 text-white"
          />
          <input
            type="text"
            required
            placeholder="Invitation Token"
            value={form.invitationToken}
            onChange={(e) => setForm({ ...form, invitationToken: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 font-mono text-xs text-white"
          />
          <input
            type="password"
            required
            placeholder="Password (10+ chars, upper/lower/number)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 text-white"
          />
          <input
            type="password"
            required
            placeholder="Confirm Password"
            value={form.confirmPassword}
            onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 text-white"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] py-3 text-sm font-semibold text-white"
          >
            {submitting ? 'Registering...' : 'Complete Registration'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs">
          <Link to="/admin/login" className="text-[#32D5F5] hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const res = await forgotAdminPassword(email);
      setMessage(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080D19] px-4">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#10182B] p-8">
        <BrandLogo />
        <h1 className="mt-6 font-display text-2xl font-bold text-white">Forgot Password</h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Enter your administrator email to receive a password reset link.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              {message}
            </div>
          )}
          <input
            type="email"
            required
            placeholder="admin@matitannova.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 text-sm text-white"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#2677FF] py-3 text-sm font-semibold text-white"
          >
            {submitting ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-5 text-center text-xs">
          <Link to="/admin/login" className="text-[#32D5F5] hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminResetPasswordPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await resetAdminPassword({ token, password, confirmPassword });
      setSuccess(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080D19] px-4">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#10182B] p-8">
        <BrandLogo />
        <h1 className="mt-6 font-display text-2xl font-bold text-white">Reset Password</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5 text-sm">
          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              {success}
            </div>
          )}
          <input
            type="text"
            required
            placeholder="Reset Token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 font-mono text-xs text-white"
          />
          <input
            type="password"
            required
            placeholder="New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 text-white"
          />
          <input
            type="password"
            required
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 text-white"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#2677FF] py-3 text-sm font-semibold text-white"
          >
            Update Password
          </button>
        </form>
        <div className="mt-5 text-center text-xs">
          <Link to="/admin/login" className="text-[#32D5F5] hover:underline">
            Go to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminVerifyEmailPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const runVerify = async (tok: string) => {
    try {
      const res = await verifyAdminEmail(tok);
      setStatus({ ok: true, msg: res.message });
    } catch (err) {
      setStatus({ ok: false, msg: err instanceof Error ? err.message : 'Verification failed.' });
    }
  };

  useEffect(() => {
    const initial = params.get('token');
    if (initial) runVerify(initial);
  }, [params]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080D19] px-4">
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#10182B] p-8 text-center">
        <BrandLogo />
        <h1 className="mt-6 font-display text-2xl font-bold text-white">Verify Email</h1>

        {status && (
          <div
            className={`mt-5 flex items-center justify-center gap-2 rounded-xl border p-3 text-xs ${
              status.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            {status.ok ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <span>{status.msg}</span>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runVerify(token);
          }}
          className="mt-6 space-y-3"
        >
          <input
            type="text"
            required
            placeholder="Paste verification token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-4 py-3 font-mono text-xs text-white"
          />
          <button
            type="submit"
            className="w-full rounded-xl bg-[#2677FF] py-3 text-sm font-semibold text-white"
          >
            Verify Email
          </button>
        </form>

        <div className="mt-5 text-xs">
          <Link to="/admin/login" className="text-[#32D5F5] hover:underline">
            Proceed to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

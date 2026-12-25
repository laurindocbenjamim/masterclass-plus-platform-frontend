import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { MfaOtpForm } from '../components/MfaOtpForm';
import { useAuth } from '../context/AuthContext';
import {
  sanitizeSafeUrl,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/security';
import { usePageSeo } from '../utils/seo';

interface AuthPageProps {
  mode: 'login' | 'register';
}

interface AuthFormErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 21 21" className="h-4 w-4" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#f25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
      <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
      <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
    </svg>
  );
}

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(
  /\/+$/,
  ''
);

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithForm } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const isRegister = mode === 'register';
  const rawNext = searchParams.get('next');
  const nextPath =
    rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')
      ? sanitizeSafeUrl(rawNext, '/dashboard')
      : '/dashboard';

  usePageSeo({
    title: isRegister ? 'Create Account — ClassHarmony (CH+)' : 'Sign In — ClassHarmony (CH+)',
    description: isRegister
      ? 'Register for ClassHarmony (CH+) to access summit-grade masterclasses in Business, Tech, Design, Leadership, and Data & AI.'
      : 'Sign in to your ClassHarmony (CH+) account to continue your active courses and progress.',
    path: isRegister ? '/register' : '/login',
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: AuthFormErrors = {};

    const nameRes = isRegister ? validateName(name, 'Full name') : null;
    if (nameRes && !nameRes.valid) nextErrors.name = nameRes.error;

    const emailRes = validateEmail(email);
    if (!emailRes.valid) nextErrors.email = emailRes.error;

    const passRes = validatePassword(password, isRegister);
    if (!passRes.valid) nextErrors.password = passRes.error;

    if (isRegister && password !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    setFormError('');
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await loginWithForm({
        name: isRegister && nameRes ? nameRes.value : undefined,
        email: emailRes.value,
        password: passRes.value,
        provider: 'email',
        isRegister,
      });
      navigate(nextPath);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Authentication failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isMfaStep = searchParams.get('mfa') === '1';
  const mfaEmail = searchParams.get('email') ?? '';

  const handleSocialLogin = (provider: 'google' | 'microsoft') => {
    window.location.assign(
      `${API_BASE}/api/v1/auth/social/${provider}/login?next=${encodeURIComponent(nextPath)}`
    );
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      {/* Compact minimal header */}
      <header className="flex items-center justify-between border-b border-white/[0.08] px-5 py-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className="inline-flex items-center font-display text-lg font-semibold tracking-tight text-white hover:opacity-85 sm:text-xl"
        >
          <span>ClassHarmony</span>
          <span className="ml-1 text-amber-400">(CH+)</span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to home</span>
        </Link>
      </header>

      <main className="mx-auto grid max-w-[1160px] grid-cols-1 gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-20 lg:py-20">
        {/* Left editorial pitch */}
        <div className="hidden lg:block">
          <p className="text-xs font-medium text-amber-400">Member Access</p>
          <h1 className="mt-3 font-display text-5xl font-semibold leading-[1.08] tracking-tight text-white [text-wrap:balance]">
            Learn directly from leaders shipping at scale.
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-zinc-400">
            Access full syllabus playbooks, track lesson completion, and revisit summit-grade
            workshops across Business, Tech, Design, Leadership, and Data &amp; AI.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/[0.08] pt-8">
            <div>
              <p className="font-mono text-2xl font-medium text-white tabular-nums">10+</p>
              <p className="mt-1 text-xs text-zinc-500">Flagship series</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-white tabular-nums">42k+</p>
              <p className="mt-1 text-xs text-zinc-500">Active learners</p>
            </div>
            <div>
              <p className="font-mono text-2xl font-medium text-amber-400 tabular-nums">4.9 ★</p>
              <p className="mt-1 text-xs text-zinc-500">Average rating</p>
            </div>
          </div>


        </div>

        {/* Right Auth Card */}
        <div className="mx-auto w-full max-w-md rounded-2xl border border-white/12 bg-[#111114] p-7 shadow-2xl shadow-black/50 sm:p-8">
          {isMfaStep ? (
            <MfaOtpForm maskedEmail={mfaEmail} nextPath={nextPath} />
          ) : (
            <>
          {/* Route-backed Register / Login Tabs */}
          <div className="grid grid-cols-2 rounded-lg border border-white/10 bg-[#0B0B0E] p-1">
            <Link
              to="/register"
              className={`rounded-md py-2 text-center text-xs font-medium transition-colors ${
                isRegister
                  ? 'bg-white text-[#09090B]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Register
            </Link>
            <Link
              to="/login"
              className={`rounded-md py-2 text-center text-xs font-medium transition-colors ${
                !isRegister
                  ? 'bg-white text-[#09090B]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Login
            </Link>
          </div>

          <h2 className="mt-6 font-display text-2xl font-semibold tracking-tight text-white">
            {isRegister ? 'Create your account' : 'Welcome back'}
          </h2>
          <p className="mt-1.5 text-xs text-zinc-400">
            {isRegister
              ? 'Start learning with instant access to the course dashboard.'
              : 'Sign in to resume your enrolled courses and progress.'}
          </p>

          {/* Real Google / Microsoft sign-in via Kemetiz Auth Manager */}
          <div className="mt-6">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                data-testid="auth-google-button"
                onClick={() => handleSocialLogin('google')}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#16161B] px-3 text-xs font-medium text-zinc-200 transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <GoogleIcon />
                <span>Google</span>
              </button>
              <button
                type="button"
                data-testid="auth-microsoft-button"
                onClick={() => handleSocialLogin('microsoft')}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#16161B] px-3 text-xs font-medium text-zinc-200 transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <MicrosoftIcon />
                <span>Microsoft</span>
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-zinc-500">
              Social sign-in is handled securely by Kemetiz. You will return here automatically.
            </p>
          </div>

          <div className="my-6 flex items-center gap-3 text-[11px] text-zinc-500">
            <span className="h-px flex-1 bg-white/[0.08]" />
            <span>or continue with email</span>
            <span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {isRegister && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-zinc-300">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  data-testid="auth-name-input"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jordan Lee"
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-zinc-300">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                data-testid="auth-email-input"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
              {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-zinc-300">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isRegister ? 'Min 8 chars, letter + number' : 'Enter your password'}
                  className="w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password}</p>}
            </div>

            {isRegister && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-medium text-zinc-300"
                >
                  Confirm Password
                </label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-rose-400">{errors.confirmPassword}</p>
                )}
              </div>
            )}

            {formError && (
              <p
                role="alert"
                data-testid="auth-error"
                className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-300"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              data-testid="auth-submit-button"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition-colors duration-200 hover:bg-amber-400 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114]"
            >
              <span>{submitting ? 'Please wait…' : isRegister ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 flex items-center gap-1.5 text-[11px] text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>Inputs are validated and filtered against script injection.</span>
          </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

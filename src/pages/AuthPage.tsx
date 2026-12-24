import { FormEvent, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth, DemoUser } from '../context/AuthContext';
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

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 text-[#0A66C2]" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  );
}

const SOCIAL_PROVIDERS: Array<{
  id: DemoUser['provider'];
  label: string;
  email: string;
  name: string;
  icon: 'google' | 'apple' | 'linkedin' | 'github';
}> = [
  {
    id: 'google',
    label: 'Google',
    name: 'Alex Morgan',
    email: 'alex.morgan@gmail.com',
    icon: 'google',
  },
  {
    id: 'apple',
    label: 'Apple',
    name: 'Alex Morgan',
    email: 'alex.morgan@icloud.com',
    icon: 'apple',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    name: 'Alex Morgan',
    email: 'alex.morgan@linkedin-demo.com',
    icon: 'linkedin',
  },
  {
    id: 'github',
    label: 'GitHub',
    name: 'Alex Morgan',
    email: 'alex.morgan@github-demo.com',
    icon: 'github',
  },
];

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithForm, loginDemoUser } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthFormErrors>({});

  const isRegister = mode === 'register';
  const rawNext = searchParams.get('next');
  const nextPath = rawNext && rawNext.startsWith('/dashboard')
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
    if (Object.keys(nextErrors).length > 0) return;

    await loginWithForm({
      name: isRegister && nameRes ? nameRes.value : undefined,
      email: emailRes.value,
      provider: 'email',
      isRegister,
    });
    navigate(nextPath);
  };

  const handleSocialLogin = async (provider: (typeof SOCIAL_PROVIDERS)[number]) => {
    await loginWithForm({
      name: provider.name,
      email: provider.email,
      provider: provider.id,
      isRegister,
    });
    navigate(nextPath);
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

          <button
            type="button"
            onClick={() => {
              loginDemoUser();
              navigate(nextPath);
            }}
            className="mt-10 inline-flex items-center gap-2 text-xs font-medium text-zinc-300 underline decoration-white/25 underline-offset-4 transition-colors hover:text-amber-400 hover:decoration-amber-400"
          >
            <span>Enter demo dashboard immediately</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right Auth Card */}
        <div className="mx-auto w-full max-w-md rounded-2xl border border-white/12 bg-[#111114] p-7 shadow-2xl shadow-black/50 sm:p-8">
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

          {/* Social media login buttons */}
          <div className="mt-6 grid grid-cols-2 gap-2.5">
            {SOCIAL_PROVIDERS.map((provider) => (
              <button
                key={provider.id}
                type="button"
                onClick={() => handleSocialLogin(provider)}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#16161B] px-3 text-xs font-medium text-zinc-200 transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                {provider.icon === 'google' && <GoogleIcon />}
                {provider.icon === 'apple' && <AppleIcon />}
                {provider.icon === 'linkedin' && <LinkedInIcon />}
                {provider.icon === 'github' && <GitHubIcon />}
                <span>{provider.label}</span>
              </button>
            ))}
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

            <button
              type="submit"
              data-testid="auth-submit-button"
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition-colors duration-200 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114]"
            >
              <span>{isRegister ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 flex items-center gap-1.5 text-[11px] text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>Inputs are validated and filtered against script injection.</span>
          </p>
        </div>
      </main>
    </div>
  );
}

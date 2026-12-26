import React, { FormEvent, useEffect, useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { KemetizWordmark } from './KemetizBrandMark';
import {
  detectInjectionAttempt,
  sanitizeText,
  validateEmail,
  validateName,
} from '../../../utils/security';

export type KemetizAuthMode = 'register' | 'login';

interface KemetizAuthModalProps {
  open: boolean;
  initialMode: KemetizAuthMode;
  previewImage: string;
  onClose: () => void;
}

const ROLE_OPTIONS = [
  'Clinical Researcher',
  'Biotech / Lab Engineer',
  'Chemometrics Analyst',
  'Data Scientist',
  'Student / Educator',
];

export function KemetizAuthModal({
  open,
  initialMode,
  previewImage,
  onClose,
}: KemetizAuthModalProps) {
  const [mode, setMode] = useState<KemetizAuthMode>(initialMode);
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState(ROLE_OPTIONS[0]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [error, setError] = useState('');
  const [submittedMessage, setSubmittedMessage] = useState('');

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setError('');
      setSubmittedMessage('');
      setForgotSent(false);
    }
  }, [open, initialMode]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const switchMode = (nextMode: KemetizAuthMode) => {
    setMode(nextMode);
    setError('');
    setSubmittedMessage('');
    setForgotSent(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setForgotSent(false);

    if (mode === 'register') {
      const nameCheck = validateName(fullName, 'Full name');
      if (!nameCheck.valid) {
        setError(nameCheck.error ?? 'Please enter your full name.');
        return;
      }
      const orgClean = sanitizeText(organization, 120);
      if (orgClean.length < 2 || detectInjectionAttempt(organization)) {
        setError('Please enter a valid lab, institution, or company name.');
        return;
      }
    }

    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError(emailCheck.error ?? 'Please enter a valid email address.');
      return;
    }

    if (detectInjectionAttempt(password) || password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (mode === 'register') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (!acceptedTerms) {
        setError('Please accept the Terms of Service and Privacy Policy to continue.');
        return;
      }
      setError('');
      setSubmittedMessage(
        `Registration preview ready for ${sanitizeText(fullName, 80)} (${emailCheck.value}). Workspace activation is handled by the Kemetiz onboarding team.`
      );
      return;
    }

    setError('');
    setSubmittedMessage(
      `Sign-in preview validated for ${emailCheck.value}. Connect an active Kemetiz workspace account to open your live DataFiles.`
    );
  };

  const handleForgotPassword = () => {
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      setError('Enter your email address above first to preview a password reset request.');
      return;
    }
    setError('');
    setForgotSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="eko-auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative grid max-h-[92vh] w-full max-w-[960px] grid-cols-1 overflow-y-auto rounded-[16px] border border-white/[0.12] bg-white text-[#0B0B0D] shadow-[0_32px_90px_rgba(0,0,0,0.45)] eko-pop-in md:grid-cols-12 md:overflow-hidden">
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close register and sign in modal"
          className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.08] bg-white/90 text-[#4A4A55] transition-colors hover:bg-[#F5F5F7] hover:text-[#0B0B0D]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Dark Editorial Context Panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#0A0A0D] p-7 text-white sm:p-9 md:col-span-5">
          <img
            src={previewImage}
            alt="Monochrome scanning electron micrograph of cultured mammalian cells"
            referrerPolicy="no-referrer"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-luminosity"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0A0D]/80 via-[#0A0A0D]/90 to-[#0A0A0D]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-[#5B52F0]/25 blur-[90px]"
          />

          <div className="relative z-10">
            <KemetizWordmark dark className="text-[26px]" />
            <h2
              id="eko-auth-modal-title"
              className="mt-7 font-eko-serif text-[clamp(1.85rem,2.8vw,2.45rem)] font-normal leading-[1.08] tracking-[-0.02em] text-white"
            >
              {mode === 'register'
                ? 'Start your research workspace.'
                : 'Welcome back to your bench.'}
            </h2>
            <p className="mt-3.5 text-[14px] leading-relaxed text-[#B4B4C2]">
              Unify clinical blood analysis PDFs, SEM cell culture morphometry, chemometric
              modeling, and neural signal pipelines in one structured workspace.
            </p>
          </div>

          <ul className="relative z-10 mt-8 space-y-3 border-t border-white/[0.1] pt-6 text-[13px] text-[#D4D4DE]">
            <li className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8E88FF]" />
              <span>Automated tabular extraction for bloodwork &amp; lab PDFs</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8E88FF]" />
              <span>SEM cell segmentation &amp; quantitative viability metrics</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8E88FF]" />
              <span>Chemometric spectra &amp; MRI / EEG preprocessing pipelines</span>
            </li>
          </ul>

          <div className="relative z-10 mt-7 flex items-center gap-2 text-[11.5px] text-[#9A9AA8]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#8E88FF]" />
            <span>Traceable DataFiles with unit and range validation</span>
          </div>
        </div>

        {/* Right Large Register / Login Form Panel */}
        <div className="flex flex-col justify-center bg-white p-7 sm:p-10 md:col-span-7">
          {/* Mode Switcher Tabs */}
          <div className="mr-10 flex items-center gap-6 border-b border-black/[0.08]">
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`relative pb-3 text-[14px] font-semibold transition-colors ${
                mode === 'register'
                  ? 'text-[#0B0B0D]'
                  : 'text-[#7A7A86] hover:text-[#2C2C33]'
              }`}
            >
              Create account
              {mode === 'register' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#5B52F0]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`relative pb-3 text-[14px] font-semibold transition-colors ${
                mode === 'login'
                  ? 'text-[#0B0B0D]'
                  : 'text-[#7A7A86] hover:text-[#2C2C33]'
              }`}
            >
              Sign in
              {mode === 'login' && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#5B52F0]" />
              )}
            </button>
          </div>

          {submittedMessage ? (
            <div className="mt-8 space-y-5 rounded-[12px] border border-emerald-200 bg-emerald-50/70 p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Check className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-[18px] font-semibold text-emerald-950">
                  {mode === 'register' ? 'Account request validated' : 'Credentials checked'}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-emerald-900/85">
                  {submittedMessage}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-[7px] bg-[#0B0B0D] px-5 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#23232A]"
                >
                  <span>Back to overview</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedMessage('');
                    setPassword('');
                    setConfirmPassword('');
                  }}
                  className="text-[13px] font-medium text-[#4A4A55] underline underline-offset-4 hover:text-[#0B0B0D]"
                >
                  Edit details
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {mode === 'register' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="eko-auth-fullname"
                      className="block text-[12.5px] font-medium text-[#2C2C33]"
                    >
                      Full name
                    </label>
                    <input
                      id="eko-auth-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Dr. Sofia Martins"
                      className="mt-1.5 w-full rounded-[7px] border border-black/[0.14] bg-[#FAF9F7] px-3.5 py-2.5 text-[14px] text-[#0B0B0D] placeholder:text-[#8E8E9A] focus:border-[#5B52F0] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="eko-auth-org"
                      className="block text-[12.5px] font-medium text-[#2C2C33]"
                    >
                      Organization / Lab
                    </label>
                    <input
                      id="eko-auth-org"
                      type="text"
                      required
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="BioCore Diagnostics"
                      className="mt-1.5 w-full rounded-[7px] border border-black/[0.14] bg-[#FAF9F7] px-3.5 py-2.5 text-[14px] text-[#0B0B0D] placeholder:text-[#8E8E9A] focus:border-[#5B52F0] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className={mode === 'register' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2' : ''}>
                <div>
                  <label
                    htmlFor="eko-auth-email"
                    className="block text-[12.5px] font-medium text-[#2C2C33]"
                  >
                    Work or academic email
                  </label>
                  <input
                    id="eko-auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="researcher@lab.org"
                    className="mt-1.5 w-full rounded-[7px] border border-black/[0.14] bg-[#FAF9F7] px-3.5 py-2.5 text-[14px] text-[#0B0B0D] placeholder:text-[#8E8E9A] focus:border-[#5B52F0] focus:bg-white focus:outline-none"
                  />
                </div>

                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="eko-auth-role"
                      className="block text-[12.5px] font-medium text-[#2C2C33]"
                    >
                      Primary discipline
                    </label>
                    <select
                      id="eko-auth-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="mt-1.5 w-full rounded-[7px] border border-black/[0.14] bg-[#FAF9F7] px-3.5 py-2.5 text-[14px] text-[#0B0B0D] focus:border-[#5B52F0] focus:bg-white focus:outline-none"
                    >
                      {ROLE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div className={mode === 'register' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2' : ''}>
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="eko-auth-password"
                      className="block text-[12.5px] font-medium text-[#2C2C33]"
                    >
                      Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="text-[12px] font-medium text-[#5B52F0] hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative mt-1.5">
                    <input
                      id="eko-auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full rounded-[7px] border border-black/[0.14] bg-[#FAF9F7] px-3.5 py-2.5 pr-10 text-[14px] text-[#0B0B0D] placeholder:text-[#8E8E9A] focus:border-[#5B52F0] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#6A6A76] hover:text-[#0B0B0D]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'register' && (
                  <div>
                    <label
                      htmlFor="eko-auth-confirm"
                      className="block text-[12.5px] font-medium text-[#2C2C33]"
                    >
                      Confirm password
                    </label>
                    <input
                      id="eko-auth-confirm"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="mt-1.5 w-full rounded-[7px] border border-black/[0.14] bg-[#FAF9F7] px-3.5 py-2.5 text-[14px] text-[#0B0B0D] placeholder:text-[#8E8E9A] focus:border-[#5B52F0] focus:bg-white focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {mode === 'register' ? (
                <label className="flex items-start gap-2.5 pt-1 text-[12.5px] leading-relaxed text-[#52525E]">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-black/[0.2] accent-[#5B52F0]"
                  />
                  <span>
                    I agree to the Kemetiz Terms of Service and Privacy Policy for biological data
                    processing previews.
                  </span>
                </label>
              ) : (
                <label className="flex items-center gap-2.5 pt-1 text-[12.5px] text-[#52525E]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-black/[0.2] accent-[#5B52F0]"
                  />
                  <span>Keep this browser signed in on trusted lab devices</span>
                </label>
              )}

              {forgotSent && (
                <p className="rounded-[7px] bg-[#5B52F0]/[0.08] px-3.5 py-2 text-[12.5px] text-[#4338CA]">
                  Password reset preview prepared for {email.trim()}.
                </p>
              )}

              {error && (
                <p className="rounded-[7px] bg-rose-50 px-3.5 py-2 text-[12.5px] font-medium text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[7px] bg-[#0B0B0D] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#23232A]"
              >
                <span>{mode === 'register' ? 'Create Kemetiz account' : 'Sign in to Kemetiz'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="pt-1 text-center text-[13px] text-[#6A6A76]">
                {mode === 'register' ? 'Already have an account? ' : 'New to Kemetiz? '}
                <button
                  type="button"
                  onClick={() => switchMode(mode === 'register' ? 'login' : 'register')}
                  className="font-semibold text-[#5B52F0] hover:underline"
                >
                  {mode === 'register' ? 'Sign in' : 'Create an account'}
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

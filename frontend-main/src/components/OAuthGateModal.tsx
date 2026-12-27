import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, X } from 'lucide-react';
import { EkoLogo } from './EkoLogo';
import { sanitizeSafeUrl } from '../utils/security';

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '').replace(
  /\/+$/,
  ''
);

function buildSocialLoginUrl(provider: 'google' | 'microsoft', redirectTarget: string): string {
  // Only keep internal frontend paths as the post-login destination.
  const sanitized = sanitizeSafeUrl(redirectTarget, '/');
  const next = sanitized.startsWith('/') && !sanitized.startsWith('//') ? sanitized : '/';
  return `${API_BASE}/api/v1/auth/social/${provider}/login?next=${encodeURIComponent(next)}`;
}

interface OAuthGateModalProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  contextLabel?: string;
  redirectTarget: string;
  onClose: () => void;
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="9.2" height="9.2" fill="#F25022" />
      <rect x="12.8" y="2" width="9.2" height="9.2" fill="#7FBA00" />
      <rect x="2" y="12.8" width="9.2" height="9.2" fill="#00A4EF" />
      <rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#FFB900" />
    </svg>
  );
}

export function OAuthGateModal({
  isOpen,
  title = 'Sign in to continue',
  subtitle = 'Authenticate with Google or Microsoft so we can pre-fill your profile and save your selected track.',
  contextLabel,
  redirectTarget,
  onClose,
}: OAuthGateModalProps) {
  const [signingInProvider, setSigningInProvider] = useState<'google' | 'microsoft' | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setSigningInProvider(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleOAuth = (provider: 'google' | 'microsoft') => {
    setSigningInProvider(provider);
    // Send the browser through the real Kemetiz SSO backend; it redirects
    // back to redirectTarget (including query params) after authentication.
    window.location.assign(buildSocialLoginUrl(provider, redirectTarget));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/75 px-4 py-6 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="oauth-gate-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !signingInProvider) onClose();
      }}
    >
      <div className="animate-modal-in w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 pb-5 pt-6">
          <div>
            <EkoLogo surface="light" className="text-[22px]" />
            <h2
              id="oauth-gate-title"
              className="mt-4 font-display text-2xl font-semibold tracking-tight text-slate-950"
            >
              {title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {contextLabel && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5B52F0]" />
              <div>
                <p className="font-semibold text-slate-900">Your selection is saved</p>
                <p className="mt-0.5 text-slate-600">{contextLabel}</p>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={signingInProvider !== null}
              onClick={() => handleOAuth('google')}
              data-testid="oauth-gate-google"
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
            >
              <GoogleIcon />
              <span>
                {signingInProvider === 'google'
                  ? 'Connecting Google account...'
                  : 'Continue with Google'}
              </span>
              {signingInProvider !== 'google' && (
                <ArrowRight className="ml-auto h-4 w-4 text-slate-400" />
              )}
            </button>

            <button
              type="button"
              disabled={signingInProvider !== null}
              onClick={() => handleOAuth('microsoft')}
              data-testid="oauth-gate-microsoft"
              className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 shadow-xs transition-all hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
            >
              <MicrosoftIcon />
              <span>
                {signingInProvider === 'microsoft'
                  ? 'Connecting Microsoft account...'
                  : 'Continue with Microsoft'}
              </span>
              {signingInProvider !== 'microsoft' && (
                <ArrowRight className="ml-auto h-4 w-4 text-slate-400" />
              )}
            </button>
          </div>

          <div className="mt-5 flex items-start gap-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-500">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="break-all">
              Redirect after login:{' '}
              <span className="font-mono text-slate-700">{redirectTarget}</span>
            </span>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-[#5B52F0]" />
            <span>Secured by Kemetiz SSO · Name and email are pre-filled automatically</span>
          </p>
        </div>
      </div>
    </div>
  );
}

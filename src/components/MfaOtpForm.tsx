import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiResendMfaOtp, apiVerifyMfaOtp } from '../services/platformApi';

interface MfaOtpFormProps {
  maskedEmail: string;
  nextPath: string;
}

/** 6-digit email OTP verification form shown after Google/Microsoft login when MFA is active. */
export function MfaOtpForm({ maskedEmail, nextPath }: MfaOtpFormProps) {
  const navigate = useNavigate();
  const { applySessionUser } = useAuth();
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleVerify = async (event: FormEvent) => {
    event.preventDefault();
    const cleaned = code.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length !== 6) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      const res = await apiVerifyMfaOtp(cleaned);
      if (res.user) {
        applySessionUser(res.user);
      }
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    setError('');
    setNotice('');
    try {
      const res = await apiResendMfaOtp();
      setNotice(`A new 6-digit code was sent to ${res.masked_email}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend verification code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div data-testid="mfa-otp-card">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
        <KeyRound className="h-5 w-5" />
      </div>
      <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight text-white">
        Confirm your account
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
        Multi-Factor Authentication is enabled on your profile. Enter the 6-digit OTP code sent to{' '}
        <span className="font-medium text-zinc-200">{maskedEmail || 'your email'}</span>.
      </p>

      <form onSubmit={handleVerify} className="mt-6 space-y-4">
        <div>
          <label htmlFor="mfa-otp-code" className="block text-xs font-medium text-zinc-300">
            6-Digit Verification Code
          </label>
          <input
            id="mfa-otp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            data-testid="mfa-otp-input"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-4 py-3 text-center font-mono text-xl tracking-[0.4em] text-white placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
          />
        </div>

        {error && (
          <p
            role="alert"
            data-testid="mfa-otp-error"
            className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-300"
          >
            {error}
          </p>
        )}

        {notice && (
          <p
            role="status"
            data-testid="mfa-otp-notice"
            className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-300"
          >
            {notice}
          </p>
        )}

        <button
          type="submit"
          data-testid="mfa-otp-submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400 disabled:opacity-60"
        >
          <span>{submitting ? 'Verifying…' : 'Verify & Sign In'}</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          data-testid="mfa-otp-resend"
          disabled={resending}
          onClick={handleResend}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/12 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/30 hover:text-white disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${resending ? 'animate-spin' : ''}`} />
          <span>{resending ? 'Sending…' : 'Resend OTP code'}</span>
        </button>
      </form>
    </div>
  );
}

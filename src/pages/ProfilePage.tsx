import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiMe, apiUpdateProfile } from '../services/platformApi';
import { ProfileMenu } from '../components/ProfileMenu';
import { usePageSeo } from '../utils/seo';

/** Authenticated learner profile page with editable user info and MFA (Email OTP) toggle. */
export function ProfilePage() {
  const { user, applySessionUser } = useAuth();

  const [name, setName] = useState(user?.name ?? '');
  const [mfaEnabled, setMfaEnabled] = useState(Boolean(user?.mfaEnabled));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  usePageSeo({
    title: 'Profile & Security — ClassHarmony (CH+)',
    description: 'Manage your ClassHarmony (CH+) profile details and Multi-Factor Authentication.',
    path: '/profile',
  });

  useEffect(() => {
    let active = true;
    void apiMe()
      .then((res) => {
        if (!active || !res.user) return;
        const synced = applySessionUser(res.user);
        setName(synced.name);
        setMfaEnabled(synced.mfaEnabled);
      })
      .catch(() => {
        if (active && user) {
          setName(user.name);
          setMfaEnabled(user.mfaEnabled);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleMfaToggle = async (checked: boolean) => {
    if (saving) return;
    const previous = mfaEnabled;
    setMfaEnabled(checked);
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      const res = await apiUpdateProfile({ mfa_enabled: checked });
      if (res.user) {
        const updated = applySessionUser(res.user);
        setMfaEnabled(updated.mfaEnabled);
      }
      setSavedNotice(
        checked
          ? 'Multi-factor authentication enabled and saved.'
          : 'Multi-factor authentication disabled and saved.'
      );
    } catch (err) {
      setMfaEnabled(previous);
      setError(err instanceof Error ? err.message : 'Failed to save MFA preference.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    setSaving(true);
    setError('');
    setSavedNotice('');
    try {
      const res = await apiUpdateProfile({ name: trimmed, mfa_enabled: mfaEnabled });
      if (res.user) {
        const updated = applySessionUser(res.user);
        setName(updated.name);
        setMfaEnabled(updated.mfaEnabled);
      }
      setSavedNotice('Profile and MFA preferences saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100">
      <header className="flex items-center justify-between border-b border-white/[0.08] px-5 py-5 sm:px-8 lg:px-12">
        <Link
          to="/dashboard"
          className="inline-flex items-center font-display text-lg font-semibold tracking-tight text-white hover:opacity-85 sm:text-xl"
        >
          <span>ClassHarmony</span>
          <span className="ml-1 text-amber-400">(CH+)</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to dashboard</span>
          </Link>
          {user && (
            <ProfileMenu initials={user.initials} userName={user.name} avatarUrl={user.avatarUrl} />
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-12 sm:px-8">
        <p className="text-xs font-medium text-amber-400">Account &amp; Security</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
          Learner Profile
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Review your account details and configure Multi-Factor Authentication for social logins.
        </p>

        <form
          onSubmit={handleSubmit}
          data-testid="profile-form"
          className="mt-8 space-y-6 rounded-2xl border border-white/12 bg-[#111114] p-6 sm:p-8"
        >
          {loading ? (
            <p className="text-xs text-zinc-400">Loading your profile…</p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="profile-name" className="block text-xs font-medium text-zinc-300">
                    Full Name
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    data-testid="profile-name-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#0B0B0E] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label htmlFor="profile-email" className="block text-xs font-medium text-zinc-300">
                    Email Address
                  </label>
                  <input
                    id="profile-email"
                    type="email"
                    data-testid="profile-email-input"
                    value={user?.email ?? ''}
                    disabled
                    className="mt-1.5 w-full rounded-lg border border-white/8 bg-[#0B0B0E]/60 px-3.5 py-2.5 text-sm text-zinc-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300">Role</label>
                  <input
                    type="text"
                    value={user?.role ?? 'aluno'}
                    disabled
                    className="mt-1.5 w-full rounded-lg border border-white/8 bg-[#0B0B0E]/60 px-3.5 py-2.5 text-sm capitalize text-zinc-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300">Member Since</label>
                  <input
                    type="text"
                    data-testid="profile-member-since"
                    value={user?.memberSince ?? ''}
                    disabled
                    className="mt-1.5 w-full rounded-lg border border-white/8 bg-[#0B0B0E]/60 px-3.5 py-2.5 text-sm text-zinc-400"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#0B0B0E] p-4">
                <label className="flex cursor-pointer items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                    <div>
                      <span className="block text-sm font-medium text-white">
                        Multi-Factor Authentication (Email OTP)
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-zinc-400">
                        When active, every sign-in with Google or Microsoft will require a 6-digit
                        one-time verification code sent to your email.
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    data-testid="profile-mfa-toggle"
                    checked={mfaEnabled}
                    disabled={saving}
                    onChange={(e) => void handleMfaToggle(e.target.checked)}
                    className="mt-1 h-4 w-4 shrink-0 accent-amber-400 disabled:opacity-60"
                  />
                </label>
              </div>

              {error && (
                <p
                  role="alert"
                  data-testid="profile-error"
                  className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-3 text-xs text-rose-300"
                >
                  {error}
                </p>
              )}

              {savedNotice && (
                <p
                  role="status"
                  data-testid="profile-saved"
                  className="flex items-center gap-2 rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs text-emerald-300"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{savedNotice}</span>
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  data-testid="profile-save-button"
                  disabled={saving}
                  className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-colors hover:bg-amber-400 disabled:opacity-60"
                >
                  {saving ? 'Saving…' : 'Save Profile'}
                </button>
              </div>
            </>
          )}
        </form>
      </main>
    </div>
  );
}

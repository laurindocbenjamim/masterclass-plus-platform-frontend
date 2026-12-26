import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface ProfileMenuProps {
  initials: string;
  userName: string;
  avatarUrl?: string | null;
  onNotify?: (message: string) => void;
}

export function ProfileMenu({ initials, userName, avatarUrl, onNotify }: ProfileMenuProps) {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { t, openLanguageModal } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const notify = (msg: string) => {
    if (onNotify) onNotify(msg);
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={`Open profile menu for ${userName}`}
        title={userName}
        data-testid="profile-menu-button"
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
          isOpen
            ? 'border-amber-400 bg-amber-400/25 text-white'
            : 'border-amber-400/40 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25'
        }`}
      >
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={userName}
            data-testid="profile-avatar-image"
            className="h-full w-full object-cover"
          />
        ) : (
          <span data-testid="profile-avatar-initials">{initials.slice(0, 2)}</span>
        )}
      </button>

      {isOpen && (
        <div
          role="menu"
          data-testid="profile-menu-popup"
          className="animate-modal-in absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-2xl border border-white/12 bg-[#111114] shadow-2xl shadow-black/60"
        >
          <div className="border-b border-white/[0.08] px-5 py-3.5">
            <p className="truncate text-sm font-semibold text-white">{userName}</p>
            {user?.email && (
              <p className="mt-0.5 truncate text-[11px] text-zinc-400">{user.email}</p>
            )}
          </div>
          <div className="py-2">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/');
              }}
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {t('home')}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/my-learning');
                notify(`${t('myPurchases')} synced in your learning hub.`);
              }}
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {t('myPurchases')}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/profile');
              }}
              data-testid="profile-nav-profile"
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Profile &amp; MFA
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/tutor');
              }}
              data-testid="profile-nav-tutor"
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              AI Tutor &amp; Grading
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/adaptive');
              }}
              data-testid="profile-nav-adaptive"
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Adaptive Path
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                navigate('/pods');
              }}
              data-testid="profile-nav-pods"
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              Study Pods
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                notify(`${t('settings')} opened for ${userName}.`);
              }}
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {t('settings')}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                notify(`${t('updates')}: All active tracks are up to date.`);
              }}
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {t('updates')}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                openLanguageModal();
              }}
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-amber-400"
            >
              {t('changeLanguage')}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                notify(`${t('helpCenter')}: Reach us via the Contact button on Home.`);
              }}
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              {t('helpCenter')}
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsOpen(false);
                logout();
                navigate('/');
              }}
              className="block w-full px-5 py-2.5 text-left text-sm text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-rose-300"
            >
              {t('logOut')}
            </button>
          </div>

          {/* Bottom Plus CTA block matching screenshot */}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsOpen(false);
              navigate('/courses');
            }}
            className="block w-full border-t border-white/[0.08] bg-[#16161B] px-5 py-4 text-left transition-colors hover:bg-white/[0.06]"
          >
            <p className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-white">
              <span>{t('getPlusTitle')}</span>
              <span className="rounded bg-amber-400 px-1.5 py-0.5 font-sans text-[10px] font-bold tracking-wide text-[#09090B]">
                {t('getPlusBadge')}
              </span>
            </p>
            <p className="mt-1 text-xs text-zinc-400">{t('getPlusSubtitle')}</p>
          </button>
        </div>
      )}
    </div>
  );
}

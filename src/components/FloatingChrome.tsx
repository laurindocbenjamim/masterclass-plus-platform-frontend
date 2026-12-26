import { Search, Instagram, Linkedin, Youtube } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { ProfileMenu } from './ProfileMenu';

interface FloatingChromeProps {
  onOpenSearch: () => void;
  onOpenContact: () => void;
  onScrollTop: () => void;
  isOverVideo: boolean;
  showLoginButton: boolean;
}

function XSocialIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export const SOCIAL_LINKS = [
  {
    name: 'X',
    href: '#footer',
    label: 'Follow ClassHarmony (CH+) on X',
    icon: 'x' as const,
  },
  {
    name: 'LinkedIn',
    href: '#footer',
    label: 'Follow ClassHarmony (CH+) on LinkedIn',
    icon: 'linkedin' as const,
  },
  {
    name: 'YouTube',
    href: '#footer',
    label: 'Watch ClassHarmony (CH+) on YouTube',
    icon: 'youtube' as const,
  },
  {
    name: 'Instagram',
    href: '#footer',
    label: 'Follow ClassHarmony (CH+) on Instagram',
    icon: 'instagram' as const,
  },
];

export function SocialGlyph({
  type,
  className = 'h-4 w-4',
}: {
  type: 'x' | 'linkedin' | 'youtube' | 'instagram';
  className?: string;
}) {
  switch (type) {
    case 'x':
      return <XSocialIcon className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'youtube':
      return <Youtube className={className} />;
    case 'instagram':
      return <Instagram className={className} />;
  }
}

export function FloatingChrome({
  onOpenSearch,
  onOpenContact,
  onScrollTop,
  isOverVideo,
  showLoginButton,
}: FloatingChromeProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  return (
    <>
      {/* Minimal floating top controls — no standard navigation bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-start justify-between px-5 py-5 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={onScrollTop}
          className="pointer-events-auto inline-flex items-center whitespace-nowrap rounded-lg px-2 py-1.5 font-display text-lg font-semibold tracking-tight text-white transition-opacity duration-200 hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 sm:text-xl"
          aria-label="ClassHarmony (CH+) home"
        >
          <span>ClassHarmony</span>
          <span className="ml-1 text-amber-400">(CH+)</span>
        </button>

        <div className="pointer-events-auto flex flex-col items-end gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="open-search-button"
              onClick={onOpenSearch}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#09090B]/60 text-zinc-200 backdrop-blur-xl transition-all duration-200 hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              aria-label="Search courses and instructors"
              title="Search (⌘K)"
            >
              <Search className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenContact}
              className="inline-flex h-10 items-center justify-center whitespace-nowrap shrink-0 rounded-full border border-white/15 bg-[#09090B]/60 px-5 text-sm font-medium text-white backdrop-blur-xl transition-all duration-200 hover:border-white/35 hover:bg-white hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {t('contact')}
            </button>
          </div>

          {/* Profile avatar + popup when signed in; Login only for guests */}
          {user ? (
            <ProfileMenu
              initials={user.initials}
              userName={user.name}
              avatarUrl={user.avatarUrl}
            />
          ) : (
            <Link
              to="/login"
              data-testid="floating-login-button"
              tabIndex={showLoginButton ? 0 : -1}
              aria-hidden={!showLoginButton}
              className={`inline-flex h-10 items-center justify-center whitespace-nowrap shrink-0 rounded-full bg-white px-5 text-sm font-semibold text-[#09090B] shadow-lg shadow-black/40 transition-all duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                showLoginButton
                  ? 'pointer-events-auto translate-y-0 opacity-100'
                  : 'pointer-events-none -translate-y-2 opacity-0'
              }`}
            >
              {t('login')}
            </Link>
          )}
        </div>
      </div>

      {/* Bottom-left floating social icons visible over the video stage */}
      <div
        className={`fixed bottom-6 left-5 z-30 hidden items-center gap-2 transition-all duration-300 sm:left-8 lg:left-12 md:flex ${
          isOverVideo
            ? 'pointer-events-auto opacity-100 translate-y-0'
            : 'pointer-events-none opacity-0 translate-y-2'
        }`}
        aria-label="Social links"
      >
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.name}
            href={item.href}
            aria-label={item.label}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#09090B]/55 text-zinc-300 backdrop-blur-xl transition-all duration-200 hover:border-white/30 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <SocialGlyph type={item.icon} className="h-3.5 w-3.5" />
          </a>
        ))}
      </div>
    </>
  );
}

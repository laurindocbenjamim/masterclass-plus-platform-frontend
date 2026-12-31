import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { SOCIAL_LINKS, SocialGlyph } from './FloatingChrome';
import { validateEmail } from '../utils/security';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { EkoLogo } from './EkoLogo';

interface FooterProps {
  onOpenContact: () => void;
  onOpenSearch: () => void;
}

export function Footer({ onOpenContact, onOpenSearch }: FooterProps) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [email, setEmail] = useState('');
  const [errorText, setErrorText] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    const res = validateEmail(email);
    if (!res.valid) {
      setErrorText(res.error ?? 'Please enter a valid email address.');
      setStatus('error');
      return;
    }
    setErrorText('');
    setStatus('subscribed');
    setEmail('');
  };

  return (
    <footer
      id="footer"
      className="relative z-10 border-t border-white/[0.08] bg-[#070709] px-5 pb-12 pt-20 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[1320px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.3fr_0.9fr_0.9fr_1.4fr]">
          {/* Brand summary */}
          <div>
            <Link
              to="/"
              className="inline-flex items-center transition-opacity hover:opacity-90"
              aria-label=".eko+ home"
            >
              <EkoLogo surface="dark" adaptToLightTheme imgClassName="h-8 w-auto" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
              {t('footerTagline')}
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  aria-label={item.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#111114] text-zinc-400 transition-colors duration-200 hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C75FF]"
                >
                  <SocialGlyph type={item.icon} className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links: Platform */}
          <div>
            <h3 className="text-sm font-medium text-white">{t('footerPlatform')}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <Link to="/courses" className="transition-colors hover:text-white">
                  {t('allCourses')}
                </Link>
              </li>
              <li>
                <Link to="/my-learning" className="transition-colors hover:text-white">
                  {t('myLearning')}
                </Link>
              </li>
              {user ? (
                <li>
                  <Link to="/profile" className="transition-colors hover:text-white">
                    Profile &amp; MFA
                  </Link>
                </li>
              ) : (
                <>
                  <li>
                    <Link to="/login" className="transition-colors hover:text-white">
                      {t('login')}
                    </Link>
                  </li>
                  <li>
                    <Link to="/register" className="transition-colors hover:text-white">
                      {t('register')}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* Quick Links: Community */}
          <div>
            <h3 className="text-sm font-medium text-white">{t('footerResources')}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="transition-colors hover:text-white"
                >
                  {t('footerSearchCatalog')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  data-testid="open-contact-button"
                  onClick={onOpenContact}
                  className="transition-colors hover:text-white"
                >
                  {t('footerContactUs')}
                </button>
              </li>
              <li>
                <Link to="/sitemap" className="transition-colors hover:text-white">
                  {t('footerSitemap')}
                </Link>
              </li>
              <li>
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-white"
                >
                  XML Map
                </a>
              </li>
              <li>
                <Link to="/eko" className="transition-colors hover:text-white">
                  kemetiz
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h3 className="text-sm font-medium text-white">{t('footerNewsletter')}</h3>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              {t('footerNewsletterDesc')}
            </p>
            <form onSubmit={handleSubscribe} noValidate className="mt-5">
              <div className="flex items-center gap-2 rounded-full border border-white/12 bg-[#111114] p-1.5 pl-4 focus-within:border-[#7C75FF]">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  maxLength={160}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') {
                      setStatus('idle');
                      setErrorText('');
                    }
                  }}
                  placeholder={t('footerEmailPlaceholder')}
                  className="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#09090B] transition-colors duration-200 hover:bg-[#7C75FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C75FF]"
                >
                  {status === 'subscribed' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </div>
              {status === 'error' && (
                <p className="mt-2 pl-2 text-xs text-rose-400">{errorText}</p>
              )}
              {status === 'subscribed' && (
                <p className="mt-2 pl-2 text-xs text-[#B9B5FF]">
                  {t('footerSubscribed')}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} .eko+ · kemetizlab. {t('footerRights')}</p>
          <div className="flex items-center gap-6">
            <Link to="/sitemap" className="transition-colors hover:text-zinc-300">
              {t('footerSitemap')}
            </Link>
            <button
              type="button"
              onClick={onOpenContact}
              className="transition-colors hover:text-zinc-300"
            >
              {t('footerEnterprise')}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

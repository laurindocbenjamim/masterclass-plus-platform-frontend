import { FormEvent, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SOCIAL_LINKS, SocialGlyph } from './FloatingChrome';

interface FooterProps {
  onOpenContact: () => void;
  onOpenSearch: () => void;
}

export function Footer({ onOpenContact, onOpenSearch }: FooterProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'subscribed'>('idle');

  const handleSubscribe = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      return;
    }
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
            <a
              href="#hero"
              className="inline-flex items-center font-display text-xl font-semibold tracking-tight text-white"
            >
              <span className="mr-0.5 text-amber-400">+</span>
              <span>masterclass</span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
              Summit-grade courses led by active engineers, designers, founders, and executive
              operators.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  aria-label={item.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#111114] text-zinc-400 transition-colors duration-200 hover:border-white/30 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <SocialGlyph type={item.icon} className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links: Platform */}
          <div>
            <h3 className="text-sm font-medium text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <a href="#about" className="transition-colors hover:text-white">
                  About Us
                </a>
              </li>
              <li>
                <a href="#vision" className="transition-colors hover:text-white">
                  Our Vision
                </a>
              </li>
              <li>
                <a href="#courses" className="transition-colors hover:text-white">
                  Courses
                </a>
              </li>
              <li>
                <a href="#top-courses" className="transition-colors hover:text-white">
                  Top Courses
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Links: Community */}
          <div>
            <h3 className="text-sm font-medium text-white">Community</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <a href="#team" className="transition-colors hover:text-white">
                  Meet Our Team
                </a>
              </li>
              <li>
                <a href="#testimonials" className="transition-colors hover:text-white">
                  Testimonials
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenSearch}
                  className="transition-colors hover:text-white"
                >
                  Search Catalog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="transition-colors hover:text-white"
                >
                  Contact Us
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h3 className="text-sm font-medium text-white">Newsletter</h3>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Monthly briefings when new summit series and executive workshops go live.
            </p>
            <form onSubmit={handleSubscribe} noValidate className="mt-5">
              <div className="flex items-center gap-2 rounded-full border border-white/12 bg-[#111114] p-1.5 pl-4 focus-within:border-amber-400">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== 'idle') setStatus('idle');
                  }}
                  placeholder="Enter your email"
                  className="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#09090B] transition-colors duration-200 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  {status === 'subscribed' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </div>
              {status === 'error' && (
                <p className="mt-2 pl-2 text-xs text-rose-400">
                  Please enter a valid email address.
                </p>
              )}
              {status === 'subscribed' && (
                <p className="mt-2 pl-2 text-xs text-amber-400">
                  Subscribed. Welcome to +masterclass briefings.
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} +masterclass · kemetizlab. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#courses" className="transition-colors hover:text-zinc-300">
              Curriculum
            </a>
            <button
              type="button"
              onClick={onOpenContact}
              className="transition-colors hover:text-zinc-300"
            >
              Enterprise Inquiries
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

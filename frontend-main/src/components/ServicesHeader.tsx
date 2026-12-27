import { Link, useLocation } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EkoLogo } from './EkoLogo';

interface ServicesHeaderProps {
  onOpenSignIn?: () => void;
}

export function ServicesHeader({ onOpenSignIn }: ServicesHeaderProps) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();

  const navItems = [
    { to: '/mentoring', label: 'Mentoring' },
    { to: '/bootcamp', label: 'Bootcamps' },
    { to: '/courses', label: 'All Courses' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <div className="flex items-center gap-8">
          <Link to="/" aria-label=".eko+ home" className="shrink-0">
            <EkoLogo surface="light" className="text-[22px]" />
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            {navItems.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`transition-colors ${
                    active
                      ? 'font-semibold text-[#5B52F0]'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 sm:flex">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#5B52F0] text-[10px] font-semibold text-white">
                  {user.initials}
                </span>
                <span className="max-w-[140px] truncate">{user.name}</span>
                {user.provider === 'google' || user.provider === 'microsoft' ? (
                  <span className="font-mono text-[10px] uppercase text-slate-400">
                    {user.provider}
                  </span>
                ) : null}
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : onOpenSignIn ? (
            <button
              type="button"
              onClick={onOpenSignIn}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#5B52F0]"
            >
              <User className="h-3.5 w-3.5" />
              <span>Sign in</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#09090B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#5B52F0]"
            >
              <span>Sign in</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

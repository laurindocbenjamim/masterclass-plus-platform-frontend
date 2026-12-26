import { useEffect } from 'react';
import { Check, Globe, X } from 'lucide-react';
import {
  AppLanguage,
  LANGUAGE_OPTIONS,
  useLanguage,
} from '../context/LanguageContext';

export function LanguageModal() {
  const {
    language,
    setLanguage,
    t,
    isLanguageModalOpen,
    closeLanguageModal,
  } = useLanguage();

  useEffect(() => {
    if (!isLanguageModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeLanguageModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLanguageModalOpen, closeLanguageModal]);

  if (!isLanguageModalOpen) return null;

  const handleSelect = (code: AppLanguage) => {
    setLanguage(code);
    closeLanguageModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t('chooseLanguage')}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeLanguageModal();
      }}
    >
      <div className="animate-modal-in w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-[#111114] p-6 shadow-2xl shadow-black/60">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/12 text-amber-400">
              <Globe className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight text-white">
                {t('chooseLanguage')}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                {t('chooseLanguageDesc')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeLanguageModal}
            aria-label="Close"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 space-y-2.5">
          {LANGUAGE_OPTIONS.map((opt) => {
            const isActive = language === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                data-testid={`language-option-${opt.code}`}
                onClick={() => handleSelect(opt.code)}
                aria-pressed={isActive}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isActive
                    ? 'border-amber-400 bg-amber-400/10 text-white'
                    : 'border-white/10 bg-[#16161B] text-zinc-200 hover:border-white/25 hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-medium ${
                      isActive
                        ? 'bg-amber-400 text-[#09090B]'
                        : 'border border-white/10 bg-[#0D0D11] text-zinc-400'
                    }`}
                  >
                    {opt.shortCode}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {opt.nativeLabel}
                    </p>
                    <p className="text-xs text-zinc-400">{opt.englishLabel}</p>
                  </div>
                </div>

                {isActive && (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-amber-400">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

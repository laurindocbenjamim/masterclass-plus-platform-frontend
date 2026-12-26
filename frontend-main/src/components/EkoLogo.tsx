import { EkoWordmark } from './EkoBrandMark';

interface EkoLogoProps {
  /** 'light' renders dark text on white surfaces; 'dark' renders white text on dark surfaces. */
  surface?: 'light' | 'dark';
  /** Automatically flips to dark ink inside .ch-light-theme containers (already handled by theme rules). */
  adaptToLightTheme?: boolean;
  className?: string;
  /** Optional sizing override passed from legacy call sites. */
  imgClassName?: string;
}

/**
 * Crisp, full-size pure-text Tailwind CSS `.eko+` brand wordmark with the `+` centered directly above the `o`.
 */
export function EkoLogo({
  surface = 'light',
  className = '',
  imgClassName = '',
}: EkoLogoProps) {
  const isLarge = imgClassName.includes('h-9');
  const isCompact = imgClassName.includes('h-6');

  const sizeClass = isLarge
    ? 'text-[34px] sm:text-[38px]'
    : isCompact
      ? 'text-[22px] sm:text-[24px]'
      : 'text-[25px] sm:text-[28px]';

  const plusColor = surface === 'dark' ? 'text-[#7C75FF]' : 'text-[#5B52F0]';
  const dotColor = surface === 'dark' ? 'bg-[#7C75FF]' : 'bg-[#5B52F0]';
  const borderColor = surface === 'dark' ? 'border-[#7C75FF]' : 'border-[#5B52F0]';

  return (
    <span className={`inline-flex shrink-0 items-center rounded-xl border-2 ${borderColor} px-3 py-1.5 leading-none pt-[0.35em] ${className}`}>
      <EkoWordmark
        prefixDot
        dark={surface === 'dark'}
        className={sizeClass}
        plusClassName={plusColor}
        dotClassName={dotColor}
      />
    </span>
  );
}

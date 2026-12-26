interface EkoLogoProps {
  /** 'light' renders directly on white backgrounds; 'dark' wraps in a crisp white plate so the navy EKO mark stays high-contrast on dark backgrounds. */
  surface?: 'light' | 'dark';
  /** Adds .eko-logo-plate so dark-surface plates seamlessly dissolve inside .ch-light-theme containers (like the shared Footer on white pages). */
  adaptToLightTheme?: boolean;
  className?: string;
  imgClassName?: string;
}

export function EkoLogo({
  surface = 'light',
  adaptToLightTheme = false,
  className = '',
  imgClassName = 'h-7 w-auto sm:h-8',
}: EkoLogoProps) {
  const plateClass =
    surface === 'dark'
      ? `inline-flex items-center rounded-md bg-white px-2.5 py-1 shadow-sm ${
          adaptToLightTheme ? 'eko-logo-plate' : ''
        }`
      : 'inline-flex items-center';

  return (
    <span className={`${plateClass} ${className}`}>
      <img
        src="/assets/aistudio/EKO__ea9b4a83.png"
        alt="EKO"
        className={`block object-contain select-none ${imgClassName}`}
        draggable={false}
      />
    </span>
  );
}

import React from 'react';

interface EkoWordmarkProps {
  prefixDot?: boolean;
  capitalized?: boolean;
  className?: string;
  plusClassName?: string;
  dotClassName?: string;
  dark?: boolean;
}

/**
 * Renders the exact eko wordmark with the "+" symbol centered directly above the "o".
 */
export function EkoWordmark({
  prefixDot = false,
  capitalized = false,
  className = '',
  plusClassName = '',
  dotClassName = '',
  dark = false,
}: EkoWordmarkProps) {
  const lead = capitalized ? 'Ek' : 'ek';
  return (
    <span
      className={`inline-flex items-baseline font-display font-bold tracking-[-0.04em] leading-none select-none ${
        dark ? 'text-white' : 'text-[#0A0A0D]'
      } ${className}`}
      aria-label={prefixDot ? '.eko+' : capitalized ? 'Eko+' : 'eko+'}
    >
      {prefixDot && (
        <span
          aria-hidden="true"
          className={`mr-[0.14em] inline-block h-[0.22em] w-[0.22em] shrink-0 rounded-full ${
            dotClassName || 'bg-current'
          }`}
        />
      )}
      <span>{lead}</span>
      <span className="relative inline-block">
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 -top-[0.46em] -translate-x-1/2 font-sans text-[0.52em] font-bold leading-none ${
            plusClassName || 'text-current'
          }`}
        >
          +
        </span>
        <span>o</span>
      </span>
    </span>
  );
}

/**
 * Renders the signature four-corner indigo focus reticle (⌜ ⌝ ⌞ ⌟).
 */
export function CornerReticle({
  colorClass = 'border-[#635BFF]',
  sizeClass = 'h-3.5 w-3.5',
  strokeClass = 'border-[1.75px]',
  className = '',
}: {
  colorClass?: string;
  sizeClass?: string;
  strokeClass?: string;
  className?: string;
}) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      <span className={`absolute -left-[1px] -top-[1px] ${sizeClass} ${strokeClass} ${colorClass} border-b-0 border-r-0`} />
      <span className={`absolute -right-[1px] -top-[1px] ${sizeClass} ${strokeClass} ${colorClass} border-b-0 border-l-0`} />
      <span className={`absolute -bottom-[1px] -left-[1px] ${sizeClass} ${strokeClass} ${colorClass} border-r-0 border-t-0`} />
      <span className={`absolute -bottom-[1px] -right-[1px] ${sizeClass} ${strokeClass} ${colorClass} border-l-0 border-t-0`} />
    </div>
  );
}

/**
 * Monochrome institutional wordmarks for the Trusted By strip (biomedical & data research domain).
 */
export function TrustedBrandLogos() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 sm:justify-between">
      <div className="font-display text-lg font-extrabold tracking-[0.14em] text-[#9EA1A6] uppercase select-none">
        BIOGENIX
      </div>
      <div className="font-eko-serif text-xl font-semibold tracking-tight text-[#9EA1A6] select-none">
        NordicMed
      </div>
      <div className="font-mono text-base font-bold tracking-[0.16em] text-[#9EA1A6] uppercase select-none">
        HELIX·LAB
      </div>
      <div className="font-display text-lg font-bold tracking-[0.06em] text-[#9EA1A6] select-none">
        Veritas Clinical
      </div>
      <div className="font-display text-xl font-semibold tracking-[-0.03em] text-[#9EA1A6] lowercase select-none">
        neurocore
      </div>
    </div>
  );
}

/**
 * Minimalist neural EEG / signal-processing waveform diagram shown inside the Brain analysis card.
 */
export function BrainSignalDiagram() {
  return (
    <svg
      viewBox="0 0 220 96"
      className="h-full w-full"
      role="img"
      aria-label="Processed neural EEG alpha and beta signal waveform"
    >
      <rect width="220" height="96" rx="6" fill="#0F1016" />
      {/* Faint calibration grid */}
      <path
        d="M0 24 H220 M0 48 H220 M0 72 H220 M55 0 V96 M110 0 V96 M165 0 V96"
        stroke="#FFFFFF"
        strokeOpacity="0.06"
        strokeWidth="1"
      />
      {/* Baseline EEG trace */}
      <path
        d="M8 58 Q20 42 32 58 T56 54 T80 62 T104 44 T128 56 T152 38 T176 58 T212 52"
        fill="none"
        stroke="#9A9AA8"
        strokeOpacity="0.45"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {/* Extracted cortical signal wave */}
      <path
        d="M8 48 L22 48 L30 34 L38 64 L46 28 L55 56 L64 46 L82 46 L90 30 L98 66 L108 22 L117 59 L126 45 L144 45 L152 33 L161 62 L170 29 L179 54 L190 46 L212 46"
        fill="none"
        stroke="#7A73FF"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {/* Peak detection markers */}
      <circle cx="46" cy="28" r="2.8" fill="#FFFFFF" stroke="#635BFF" strokeWidth="1.5" />
      <circle cx="108" cy="22" r="2.8" fill="#FFFFFF" stroke="#635BFF" strokeWidth="1.5" />
      <circle cx="170" cy="29" r="2.8" fill="#FFFFFF" stroke="#635BFF" strokeWidth="1.5" />
    </svg>
  );
}

